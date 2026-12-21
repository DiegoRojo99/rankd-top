'use client';

import { useState } from 'react';
import { getIdToken } from 'firebase/auth';
import { X } from 'lucide-react';
import { auth } from '@/lib/firebaseClient';
import { MAX_IMPORT_TEXT_LENGTH, parseImportItems, validateImportItems, type ImportSeparator } from '@/lib/importItems';

type Props = {
  listId: string;
  onClose: () => void;
  onItemsImported: () => void;
};

export default function ImportItemsForm({ listId, onClose, onItemsImported }: Props) {
  const [text, setText] = useState('');
  const [separator, setSeparator] = useState<ImportSeparator>('newline');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  let items: string[] = [];
  let parseError = '';
  try {
    items = parseImportItems(text, separator);
    if (text.trim()) parseError = validateImportItems(items) || '';
  } catch (error) {
    parseError = error instanceof Error ? error.message : 'Unable to read items.';
  }

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > MAX_IMPORT_TEXT_LENGTH) {
      setError('CSV file is too large (maximum 100 KB).');
      return;
    }
    try {
      setText(await file.text());
      setSeparator('comma');
      setError('');
    } catch {
      setError('Could not read the file. Please try again.');
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (parseError || validateImportItems(items)) return;
    setIsSubmitting(true);
    setError('');
    try {
      if (!auth.currentUser) throw new Error('Please log in to import items.');
      const idToken = await getIdToken(auth.currentUser);
      const response = await fetch(`/api/lists/${listId}/items/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, idToken }),
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Failed to import items.');
      }
      onItemsImported();
      onClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to import items. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="import-title" className="card-brutal bg-cream p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 id="import-title" className="font-heading text-xl font-bold">Import Items</h3>
          <button type="button" onClick={onClose} disabled={isSubmitting} aria-label="Close import" className="p-1 hover:bg-stone-200 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="import-file" className="block text-sm font-bold mb-2">Upload CSV (optional)</label>
            <input id="import-file" type="file" accept=".csv,text/csv" onChange={handleFile} disabled={isSubmitting} className="block w-full text-sm" />
            <p className="text-sm text-stone-600 mt-1">Each cell becomes an item, including headers. Remove any headers you don&apos;t want.</p>
          </div>
          <div>
            <label htmlFor="import-separator" className="block text-sm font-bold mb-2">Separator</label>
            <select id="import-separator" value={separator} onChange={(e) => setSeparator(e.target.value as ImportSeparator)} disabled={isSubmitting} className="w-full px-3 py-2 border-2 border-stone-950 rounded-lg">
              <option value="newline">New line</option>
              <option value="comma">Comma or new line (CSV)</option>
              <option value="semicolon">Semicolon or new line</option>
            </select>
          </div>
          <div>
            <label htmlFor="import-text" className="block text-sm font-bold mb-2">Items</label>
            <textarea id="import-text" value={text} onChange={(e) => { setText(e.target.value); setError(''); }} disabled={isSubmitting} maxLength={MAX_IMPORT_TEXT_LENGTH} rows={6} placeholder="Paste items here..." className="w-full px-3 py-2 border-2 border-stone-950 rounded-lg" />
            <p className="text-sm text-stone-600">Up to 500 items, 100 characters per name. In CSV, quote items containing separators.</p>
          </div>
          {(error || parseError) && <p role="alert" className="text-sm text-red-700">{error || parseError}</p>}
          {items.length > 0 && !parseError && (
            <div>
              <p className="text-sm font-bold mb-1">Preview ({items.length} {items.length === 1 ? 'item' : 'items'})</p>
              <ol className="list-decimal list-inside max-h-32 overflow-y-auto text-sm break-words">
                {items.map((item, index) => <li key={index}>{item}</li>)}
              </ol>
              <p className="text-sm text-stone-600 mt-1">Items will be appended to the end of your list.</p>
            </div>
          )}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="btn-brutal bg-stone-200 text-stone-950 flex-1">Cancel</button>
            <button type="submit" disabled={isSubmitting || !!error || !!parseError || items.length === 0} className="btn-brutal bg-orange-500 text-white flex-1">
              {isSubmitting ? 'Importing...' : 'Import Items'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
