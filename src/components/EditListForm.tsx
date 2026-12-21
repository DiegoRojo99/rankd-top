'use client';

import { useState } from 'react';
import { getIdToken } from 'firebase/auth';
import { X } from 'lucide-react';
import { auth } from '@/lib/firebaseClient';
import TagSelector from './TagSelector';

export type ListDetails = {
  title: string;
  description: string | null;
  isPublic: boolean;
  tags: { tag: { id: string; name: string; color: string } }[];
};

type Props = {
  listId: string;
  list: ListDetails;
  onClose: () => void;
  onSaved: (list: ListDetails) => void;
};

export default function EditListForm({ listId, list, onClose, onSaved }: Props) {
  const [title, setTitle] = useState(list.title);
  const [description, setDescription] = useState(list.description ?? '');
  const [isPublic, setIsPublic] = useState(list.isPublic);
  const [tags, setTags] = useState(list.tags.map(({ tag }) => tag.name));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError('A list title is required.');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      if (!auth.currentUser) throw new Error('Please log in to edit this list.');
      const idToken = await getIdToken(auth.currentUser);
      const response = await fetch(`/api/lists/${listId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, isPublic, tags, idToken }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Failed to update list.');
      onSaved(result);
      onClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to update list. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="edit-list-title" className="card-brutal bg-cream p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 id="edit-list-title" className="font-heading text-xl font-bold">Edit List</h2>
          <button type="button" onClick={onClose} disabled={isSubmitting} aria-label="Close edit list" className="p-1 hover:bg-stone-200 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="edit-list-name" className="block text-sm font-bold mb-2">List Title *</label>
            <input id="edit-list-name" value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={100} disabled={isSubmitting} className="w-full px-3 py-2 border-2 border-stone-950 rounded-lg" />
            <p className="text-sm text-stone-600 mt-1">{title.length}/100 characters</p>
          </div>
          <div>
            <label htmlFor="edit-list-description" className="block text-sm font-bold mb-2">Description (Optional)</label>
            <textarea id="edit-list-description" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={500} rows={4} disabled={isSubmitting} className="w-full px-3 py-2 border-2 border-stone-950 rounded-lg resize-none" />
            <p className="text-sm text-stone-600 mt-1">{description.length}/500 characters</p>
          </div>
          <TagSelector selectedTags={tags} onTagsChange={setTags} disabled={isSubmitting} />
          <div>
            <div className="flex items-center gap-3">
              <input id="edit-list-public" type="checkbox" checked={isPublic} onChange={(event) => setIsPublic(event.target.checked)} disabled={isSubmitting} className="w-4 h-4 text-orange-500 border-2 border-stone-950 rounded focus:ring-orange-500" />
              <label htmlFor="edit-list-public" className="text-sm font-medium text-stone-950">Make this list public</label>
            </div>
            <p className="text-sm text-stone-600 mt-1">Private lists are not access-restricted and can still be viewed by others.</p>
          </div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <div className="flex flex-wrap gap-3 pt-2">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="btn-brutal bg-stone-200 text-stone-950 flex-1">Cancel</button>
            <button type="submit" disabled={isSubmitting || !title.trim()} className="btn-brutal bg-orange-500 text-white flex-1">
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
