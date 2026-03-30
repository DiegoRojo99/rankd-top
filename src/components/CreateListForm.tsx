'use client';

import { useState } from 'react';
import { useUser } from '@/context/UserContext';
import { getIdToken } from 'firebase/auth';
import { auth } from '@/lib/firebaseClient';
import { useRouter } from 'next/navigation';
import TagSelector from './TagSelector';

export default function CreateListForm() {
  const { user, loading } = useUser();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    isPublic: true,
  });
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !formData.title.trim()) return;

    setIsSubmitting(true);
    try {
      const idToken = await getIdToken(auth.currentUser!);
      
      const response = await fetch('/api/lists', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          tags: selectedTags,
          idToken,
        }),
      });

      if (response.ok) {
        const newList = await response.json();
        router.push(`/lists/${newList.id}`);
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error creating list:', error);
      alert('Failed to create list. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Authentication Required</h2>
          <p className="text-stone-600 mb-6">Please log in to create a list.</p>
          <a
            href="/login"
            className="btn-brutal bg-orange-500 text-white"
          >
            Log in
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-2xl">
        <div className="card-brutal p-8">
          <h1 className="font-heading text-3xl font-bold text-stone-950 mb-6">
            Create New List
          </h1>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-bold text-stone-950 mb-2">
                List Title *
              </label>
              <input
                type="text"
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 border-2 border-stone-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="e.g., Best Pizza Places in NYC"
                required
                maxLength={100}
              />
              <p className="text-sm text-stone-600 mt-1">
                {formData.title.length}/100 characters
              </p>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-bold text-stone-950 mb-2">
                Description (Optional)
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 border-2 border-stone-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                placeholder="Tell us more about this list..."
                rows={4}
                maxLength={500}
              />
              <p className="text-sm text-stone-600 mt-1">
                {formData.description.length}/500 characters
              </p>
            </div>

            <TagSelector
              selectedTags={selectedTags}
              onTagsChange={setSelectedTags}
              placeholder="Add tags to help others discover your list..."
            />

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="isPublic"
                checked={formData.isPublic}
                onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
                className="w-4 h-4 text-orange-500 border-2 border-stone-950 rounded focus:ring-orange-500"
              />
              <label htmlFor="isPublic" className="text-sm font-medium text-stone-950">
                Make this list public (others can see it)
              </label>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="btn-brutal bg-stone-200 text-stone-950 flex-1"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-brutal bg-orange-500 text-white flex-1"
                disabled={isSubmitting || !formData.title.trim()}
              >
                {isSubmitting ? 'Creating...' : 'Create List'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}