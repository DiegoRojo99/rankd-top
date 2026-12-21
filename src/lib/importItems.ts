export const MAX_IMPORT_ITEMS = 500;
export const MAX_IMPORT_TEXT_LENGTH = 100_000;
export const MAX_ITEM_NAME_LENGTH = 100;

export type ImportSeparator = 'newline' | 'comma' | 'semicolon';

export function validateImportItems(items: unknown): string | null {
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_IMPORT_ITEMS) {
    return `Import between 1 and ${MAX_IMPORT_ITEMS} items at a time.`;
  }
  if (items.some((item) => typeof item !== 'string' || !item.trim() || item.trim().length > MAX_ITEM_NAME_LENGTH)) {
    return `Each item must have a name of at most ${MAX_ITEM_NAME_LENGTH} characters.`;
  }
  return null;
}

export function parseImportItems(text: string, separator: ImportSeparator): string[] {
  if (text.length > MAX_IMPORT_TEXT_LENGTH) {
    throw new Error('Import text is too large.');
  }

  if (separator === 'newline') {
    return text.replace(/^\uFEFF/, '').split(/\r\n|\r|\n/).map((item) => item.trim()).filter(Boolean);
  }

  const delimiter = separator === 'comma' ? ',' : ';';
  const input = text.replace(/^\uFEFF/, '');
  const items: string[] = [];
  let value = '';
  let quoted = false;
  let closedQuote = false;
  const addItem = () => {
    const item = value.trim();
    if (item) items.push(item);
    value = '';
    closedQuote = false;
  };

  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (quoted) {
      if (char === '"') {
        if (input[i + 1] === '"') {
          value += '"';
          i++;
        } else {
          quoted = false;
          closedQuote = true;
        }
      } else {
        value += char;
      }
    } else if (char === delimiter || char === '\n' || char === '\r') {
      addItem();
      if (char === '\r' && input[i + 1] === '\n') i++;
    } else if (char === '"' && !value.trim() && !closedQuote) {
      value = '';
      quoted = true;
    } else if (closedQuote && !/\s/.test(char)) {
      throw new Error('Unexpected text after a closing quote.');
    } else if (char === '"') {
      throw new Error('A quote must be at the start of an item.');
    } else if (!closedQuote) {
      value += char;
    }
  }
  if (quoted) throw new Error('A quoted item is missing its closing quote.');
  addItem();
  return items;
}
