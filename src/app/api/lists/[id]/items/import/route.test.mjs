import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

function loadTypeScript(path, dependencies = {}) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const exports = {};
  const require = (name) => {
    if (!(name in dependencies)) throw new Error(`Unexpected dependency: ${name}`);
    return dependencies[name];
  };
  new Function('require', 'exports', outputText)(require, exports);
  return exports;
}

const importItems = loadTypeScript('../../../../../../lib/importItems.ts');

function setup({ owner = true, lastPosition = 3, failWrite = false } = {}) {
  const saved = [];
  let transactions = 0;
  const prisma = {
    user: { findUnique: async ({ where }) => where.firebaseUid === 'user-uid' ? { id: 'user-id' } : null },
    list: { findUnique: async ({ where }) => where.id === 'list-id' ? { userId: owner ? 'user-id' : 'other-id' } : null },
    $transaction: async (callback) => {
      transactions++;
      return callback({
        listItem: {
          aggregate: async ({ where }) => {
            assert.deepEqual(where, { listId: 'list-id' });
            return { _max: { position: lastPosition } };
          },
          createMany: async ({ data }) => {
            if (failWrite) throw new Error('write failed');
            saved.push(...data);
          },
        },
      });
    },
  };
  const { POST } = loadTypeScript('./route.ts', {
    'next/server': { NextResponse: { json: (body, options) => ({ body, status: options.status }) } },
    '@/lib/prisma': { prisma },
    '@/lib/firebaseAdmin': { adminAuth: { verifyIdToken: async () => ({ uid: 'user-uid' }) } },
    '@/lib/importItems': importItems,
  });
  const post = (body, listId = 'list-id') => POST(
    { json: async () => body },
    { params: Promise.resolve({ id: listId }) },
  );
  return { post, saved, getTransactions: () => transactions };
}

test('owner imports trimmed items after the highest existing position in one transaction', async () => {
  const { post, saved, getTransactions } = setup({ lastPosition: 7 });
  const response = await post({ items: [' first ', 'second'], idToken: 'token' });
  assert.equal(response.status, 201);
  assert.deepEqual(response.body, { count: 2 });
  assert.equal(getTransactions(), 1);
  assert.deepEqual(saved, [
    { listId: 'list-id', name: 'first', position: 8 },
    { listId: 'list-id', name: 'second', position: 9 },
  ]);
});

test('an empty list starts at position one', async () => {
  const { post, saved } = setup({ lastPosition: null });
  assert.equal((await post({ items: ['first'], idToken: 'token' })).status, 201);
  assert.equal(saved[0].position, 1);
});

test('rejects non-owners, missing lists and invalid input without writing', async () => {
  const nonOwner = setup({ owner: false });
  assert.equal((await nonOwner.post({ items: ['item'], idToken: 'token' })).status, 403);
  assert.equal(nonOwner.getTransactions(), 0);
  const owner = setup();
  assert.equal((await owner.post({ items: ['item'], idToken: 'token' }, 'missing')).status, 404);
  assert.equal((await owner.post({ items: ['item'], idToken: '' })).status, 400);
  assert.equal((await owner.post({ items: ['x'.repeat(101)], idToken: 'token' })).status, 400);
  assert.equal(owner.getTransactions(), 0);
  assert.deepEqual(owner.saved, []);
});

test('reports a write failure without returning success', async () => {
  const { post, saved } = setup({ failWrite: true });
  const originalError = console.error;
  console.error = () => {};
  try {
    assert.equal((await post({ items: ['item'], idToken: 'token' })).status, 500);
    assert.deepEqual(saved, []);
  } finally {
    console.error = originalError;
  }
});
