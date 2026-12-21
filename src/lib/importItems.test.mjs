import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { parseImportItems, validateImportItems } from './importItems.ts';

test('parses lines without splitting commas and ignores blanks', () => {
  assert.deepEqual(parseImportItems('\uFEFF Alpha, Beta \r\n\r\n Gamma \r', 'newline'), ['Alpha, Beta', 'Gamma']);
});

test('parses CSV cells, escaped quotes, and embedded separators and newlines', () => {
  assert.deepEqual(parseImportItems('\uFEFF"Hello, world","Say ""hi"""\r\n"two\nlines", ,last', 'comma'),
    ['Hello, world', 'Say "hi"', 'two\nlines', 'last']);
  assert.deepEqual(parseImportItems('one;"two;three"\n four', 'semicolon'), ['one', 'two;three', 'four']);
});

test('rejects malformed quoted input', () => {
  assert.throws(() => parseImportItems('"unfinished', 'comma'), /closing quote/);
  assert.throws(() => parseImportItems('"closed"oops', 'comma'), /Unexpected text/);
  assert.throws(() => parseImportItems('un"quoted', 'comma'), /quote/);
});

test('validates import limits and names', () => {
  assert.equal(validateImportItems(['x'.repeat(100)]), null);
  assert.ok(validateImportItems([]));
  assert.ok(validateImportItems(Array(501).fill('item')));
  assert.ok(validateImportItems(['x'.repeat(101)]));
  assert.ok(validateImportItems(['  ']));
  assert.ok(validateImportItems([42]));
  assert.throws(() => parseImportItems('x'.repeat(100_001), 'newline'), /too large/);
});
