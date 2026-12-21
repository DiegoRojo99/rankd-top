import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';
import * as jsxRuntime from 'react/jsx-runtime';

function setup() {
  const states = [];
  let stateIndex = 0;
  const saved = [];
  let closed = false;
  const TagSelector = () => null;
  const source = readFileSync(new URL('./EditListForm.tsx', import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
  });
  const dependencies = {
    'react/jsx-runtime': jsxRuntime,
    react: {
      useState: initial => {
        const index = stateIndex++;
        if (!(index in states)) states[index] = initial;
        return [states[index], value => { states[index] = value; }];
      },
    },
    'firebase/auth': { getIdToken: async () => 'test-token' },
    'lucide-react': { X: () => null },
    '@/lib/firebaseClient': { auth: { currentUser: {} } },
    './TagSelector': { __esModule: true, default: TagSelector },
  };
  const exports = {};
  const require = name => {
    if (!(name in dependencies)) throw new Error(`Unexpected dependency: ${name}`);
    return dependencies[name];
  };
  new Function('require', 'exports', outputText)(require, exports);
  const props = {
    listId: 'list-id',
    list: {
      title: 'Original',
      description: 'Old description',
      isPublic: true,
      tags: [{ tag: { id: 'tag-id', name: 'existing', color: '#123456' } }],
    },
    onClose: () => { closed = true; },
    onSaved: value => saved.push(value),
  };
  const render = () => {
    stateIndex = 0;
    return exports.default(props);
  };
  const find = (element, predicate) => {
    if (!element || typeof element !== 'object') return undefined;
    if (predicate(element)) return element;
    for (const child of [].concat(element.props?.children ?? [])) {
      const found = find(child, predicate);
      if (found) return found;
    }
    return undefined;
  };
  const byId = (tree, id) => find(tree, node => node.props?.id === id);
  return { render, find, byId, TagSelector, saved, isClosed: () => closed };
}

test('prefills the editor and saves changed fields and tags', async () => {
  const ui = setup();
  let tree = ui.render();
  assert.equal(ui.byId(tree, 'edit-list-name').props.value, 'Original');
  assert.equal(ui.byId(tree, 'edit-list-description').props.value, 'Old description');
  assert.equal(ui.byId(tree, 'edit-list-public').props.checked, true);
  assert.deepEqual(ui.find(tree, node => node.type === ui.TagSelector).props.selectedTags, ['existing']);

  ui.byId(tree, 'edit-list-name').props.onChange({ target: { value: 'New title' } });
  ui.byId(tree, 'edit-list-description').props.onChange({ target: { value: '' } });
  ui.byId(tree, 'edit-list-public').props.onChange({ target: { checked: false } });
  ui.find(tree, node => node.type === ui.TagSelector).props.onTagsChange(['new']);
  tree = ui.render();

  const originalFetch = globalThis.fetch;
  const updated = { title: 'New title', description: null, isPublic: false, tags: [] };
  globalThis.fetch = async (url, options) => {
    assert.equal(url, '/api/lists/list-id');
    assert.equal(options.method, 'PUT');
    assert.deepEqual(JSON.parse(options.body), {
      title: 'New title', description: '', isPublic: false, tags: ['new'], idToken: 'test-token',
    });
    return { ok: true, json: async () => updated };
  };
  try {
    await ui.find(tree, node => node.type === 'form').props.onSubmit({ preventDefault() {} });
    assert.deepEqual(ui.saved, [updated]);
    assert.equal(ui.isClosed(), true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('keeps edits open and shows server errors', async () => {
  const ui = setup();
  const tree = ui.render();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: false, json: async () => ({ error: 'Update rejected' }) });
  try {
    await ui.find(tree, node => node.type === 'form').props.onSubmit({ preventDefault() {} });
    const alert = ui.find(ui.render(), node => node.props?.role === 'alert');
    assert.equal(alert.props.children, 'Update rejected');
    assert.deepEqual(ui.saved, []);
    assert.equal(ui.isClosed(), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
