import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

function setup({ owner = true, tokenError, failTagWrite = false } = {}) {
  let state = {
    title: 'Original',
    description: 'Old description',
    isPublic: true,
    tags: [{ id: 'existing-id', name: 'existing', color: '#123456' }],
  };
  let transactions = 0;
  const prisma = {
    user: { findUnique: async () => ({ id: 'user-id' }) },
    list: { findUnique: async ({ where }) => where.id === 'list-id' ? { userId: owner ? 'user-id' : 'other-id' } : null },
    $transaction: async (callback) => {
      transactions++;
      const draft = structuredClone(state);
      const existing = new Map(state.tags.map(tag => [tag.name, tag]));
      const tx = {
        list: {
          update: async ({ where, data }) => {
            assert.deepEqual(where, { id: 'list-id', userId: 'user-id' });
            Object.assign(draft, data);
          },
          findUniqueOrThrow: async () => ({
            ...draft,
            tags: draft.tags.map(tag => ({ tag })),
          }),
        },
        listTag: {
          deleteMany: async ({ where }) => {
            assert.deepEqual(where, { listId: 'list-id' });
            draft.tags = [];
          },
          create: async ({ data }) => {
            if (failTagWrite) throw new Error('write failed');
            assert.equal(data.listId, 'list-id');
            draft.tags.push([...existing.values()].find(tag => tag.id === data.tagId));
          },
        },
        tag: {
          upsert: async ({ where, create }) => {
            if (!existing.has(where.name)) existing.set(where.name, { id: `id-${where.name}`, ...create });
            return existing.get(where.name);
          },
        },
      };
      const result = await callback(tx);
      state = draft;
      return result;
    },
  };
  const source = readFileSync(new URL('./route.ts', import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const dependencies = {
    'next/server': { NextResponse: { json: (body, options) => ({ body, status: options?.status ?? 200 }) } },
    '@/lib/prisma': { prisma },
    '@/lib/firebaseAdmin': {
      adminAuth: { verifyIdToken: async () => { if (tokenError) throw tokenError; return { uid: 'user-uid' }; } },
    },
  };
  const exports = {};
  const require = (name) => {
    if (!(name in dependencies)) throw new Error(`Unexpected dependency: ${name}`);
    return dependencies[name];
  };
  new Function('require', 'exports', outputText)(require, exports);
  const put = (body, id = 'list-id') => exports.PUT(
    { json: async () => body },
    { params: Promise.resolve({ id }) },
  );
  return { put, getState: () => state, getTransactions: () => transactions };
}

const valid = {
  title: ' Updated title ',
  description: ' Updated description ',
  isPublic: false,
  tags: ['Existing', ' NEW ', 'new'],
  idToken: 'token',
};

test('owner updates list details and replaces tags, preserving existing tag colors', async () => {
  const { put, getState, getTransactions } = setup();
  const response = await put(valid);
  assert.equal(response.status, 200);
  assert.equal(getTransactions(), 1);
  assert.deepEqual(getState(), {
    title: 'Updated title',
    description: 'Updated description',
    isPublic: false,
    tags: [
      { id: 'existing-id', name: 'existing', color: '#123456' },
      { id: 'id-new', name: 'new', color: '#6B7280' },
    ],
  });
  assert.deepEqual(response.body.tags.map(({ tag }) => tag.name), ['existing', 'new']);
});

test('owner can clear the description and all tags', async () => {
  const { put, getState } = setup();
  assert.equal((await put({ ...valid, description: '  ', tags: [] })).status, 200);
  assert.equal(getState().description, null);
  assert.deepEqual(getState().tags, []);
});

test('rejects unauthorized and invalid updates without writing', async () => {
  const nonOwner = setup({ owner: false });
  assert.equal((await nonOwner.put(valid)).status, 403);
  assert.equal(nonOwner.getTransactions(), 0);
  const invalidToken = setup({ tokenError: { code: 'auth/id-token-expired' } });
  assert.equal((await invalidToken.put(valid)).status, 401);
  assert.equal(invalidToken.getTransactions(), 0);
  const owner = setup();
  assert.equal((await owner.put(valid, 'missing')).status, 404);
  for (const patch of [
    { title: '  ' }, { title: 'x'.repeat(101) }, { description: 'x'.repeat(501) },
    { isPublic: 'false' }, { tags: [''] }, { tags: ['x'.repeat(31)] }, { tags: [1] }, { idToken: '' },
  ]) {
    assert.equal((await owner.put({ ...valid, ...patch })).status, 400);
  }
  assert.equal(owner.getTransactions(), 0);
});

test('reports write failures without committing partial changes', async () => {
  const { put, getState } = setup({ failTagWrite: true });
  const originalError = console.error;
  console.error = () => {};
  try {
    assert.equal((await put(valid)).status, 500);
    assert.equal(getState().title, 'Original');
    assert.equal(getState().tags[0].name, 'existing');
  } finally {
    console.error = originalError;
  }
});
