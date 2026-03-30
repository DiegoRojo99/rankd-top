'use client';

import { useState } from 'react';
import { getIdToken } from 'firebase/auth';
import { auth } from '@/lib/firebaseClient';
import { X } from 'lucide-react';

type AddItemFormProps = {
  listId: string;
  onClose: () => void;
  onItemAdded: () => void; // Callback to refresh the list
};

export default function AddItemForm({ listId, onClose, onItemAdded }: AddItemFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    image: '',
    note: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) return;

    setIsSubmitting(true);
    try {
      const idToken = await getIdToken(auth.currentUser!);
      
      const response = await fetch(`/api/lists/${listId}/items`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          idToken,
        }),
      });

      if (response.ok) {
        onItemAdded(); // Refresh the list items
        setFormData({ name: '', image: '', note: '' }); // Reset form
        onClose(); // Close the modal
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error adding item:', error);
      alert('Failed to add item. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card-brutal bg-cream p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading text-xl font-bold">Add Item</h3>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-stone-200 rounded"
            disabled={isSubmitting}
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="itemName" className="block text-sm font-bold text-stone-950 mb-2">
              Item Name *
            </label>
            <input
              type="text"
              id="itemName"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border-2 border-stone-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="e.g., Margherita Pizza"
              required
              maxLength={100}
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label htmlFor="itemImage" className="block text-sm font-bold text-stone-950 mb-2">
              Image URL (Optional)
            </label>
            <input
              type="url"
              id="itemImage"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              className="w-full px-3 py-2 border-2 border-stone-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="https://example.com/image.jpg"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label htmlFor="itemNote" className="block text-sm font-bold text-stone-950 mb-2">
              Note (Optional)
            </label>
            <textarea
              id="itemNote"
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              className="w-full px-3 py-2 border-2 border-stone-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
              placeholder="Add a note about this item..."
              rows={3}
              maxLength={250}
              disabled={isSubmitting}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-brutal bg-stone-200 text-stone-950 flex-1"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-brutal bg-orange-500 text-white flex-1"
              disabled={isSubmitting || !formData.name.trim()}
            >
              {isSubmitting ? 'Adding...' : 'Add Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}