'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { Calendar, Heart, MessageCircle, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import AddItemForm from '@/components/AddItemForm';

type ListData = {
  id: string;
  title: string;
  description?: string;
  isPublic: boolean;
  createdAt: string;
  userId: string; // Add userId to check ownership
  user: {
    username: string;
    image?: string;
    firebaseUid?: string;
  };
  items: {
    id: string;
    name: string;
    image?: string;
    note?: string;
    position: number;
  }[];
  _count: {
    likes: number;
    comments: number;
  };
};

export default function ListDetailPage() {
  const params = useParams();
  const { user } = useUser();
  const [listData, setListData] = useState<ListData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddItem, setShowAddItem] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchList();
    }
  }, [params.id]);

  const fetchList = async () => {
    try {
      const response = await fetch(`/api/lists/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setListData(data);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to fetch list');
      }
    } catch (error) {
      setError('Failed to fetch list');
    } finally {
      setLoading(false);
    }
  };

  const handleItemAdded = () => {
    // Refresh the list data when an item is added
    fetchList();
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Are you sure you want to delete this item?')) {
      return;
    }

    try {
      const idToken = await fetch('/api/auth/token'); // We'll need this if you have a token endpoint
      // For now, let's get the token directly from Firebase
      const { getIdToken } = await import('firebase/auth');
      const { auth } = await import('@/lib/firebaseClient');
      const token = await getIdToken(auth.currentUser!);
      
      const response = await fetch(`/api/lists/${params.id}/items/${itemId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ idToken: token }),
      });

      if (response.ok) {
        fetchList(); // Refresh the list
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Failed to delete item. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Error</h2>
          <p className="text-stone-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!listData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">List not found</div>
      </div>
    );
  }

  const isOwner = user?.id === listData.user.firebaseUid;

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* List Header */}
        <div className="card-brutal p-8 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                {listData.isPublic ? (
                  <Eye className="w-5 h-5 text-green-500" />
                ) : (
                  <EyeOff className="w-5 h-5 text-stone-500" />
                )}
                <span className="text-sm text-stone-600">
                  {listData.isPublic ? 'Public' : 'Private'}
                </span>
              </div>
              <h1 className="font-heading text-3xl font-bold text-stone-950 mb-2">
                {listData.title}
              </h1>
              {listData.description && (
                <p className="text-stone-600 mb-4">{listData.description}</p>
              )}
            </div>
          </div>

          {/* List Meta */}
          <div className="flex items-center justify-between border-t-2 border-stone-950 pt-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                {listData.user.image && (
                  <img
                    src={listData.user.image}
                    alt={listData.user.username}
                    className="w-8 h-8 rounded-full border-2 border-stone-950"
                  />
                )}
                <span className="font-medium text-stone-950">
                  {listData.user.username}
                </span>
              </div>
              <div className="flex items-center gap-2 text-stone-600">
                <Calendar className="w-4 h-4" />
                <span className="text-sm">
                  {new Date(listData.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <Heart className="w-4 h-4" />
                <span className="text-sm">{listData._count.likes}</span>
              </div>
              <div className="flex items-center gap-1">
                <MessageCircle className="w-4 h-4" />
                <span className="text-sm">{listData._count.comments}</span>
              </div>
            </div>
          </div>
        </div>

        {/* List Items */}
        <div className="card-brutal p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-heading text-xl font-bold">
              Ranked Items ({listData.items.length})
            </h2>
            {isOwner && (
              <button 
                onClick={() => setShowAddItem(true)}
                className="btn-brutal bg-orange-500 text-white flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Item
              </button>
            )}
          </div>

          {listData.items.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-stone-600 mb-4">No items in this list yet.</p>
              {isOwner && (
                <button 
                  onClick={() => setShowAddItem(true)}
                  className="btn-brutal bg-orange-500 text-white"
                >
                  Add Your First Item
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {listData.items.map((item, index) => (
                <div 
                  key={item.id}
                  className="flex items-center gap-4 p-4 border-2 border-stone-950 rounded-lg bg-white"
                >
                  <div className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-lg border-2 border-stone-950"
                      onError={(e) => {
                        // Hide broken images
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  <div className="flex-1">
                    <h3 className="font-bold text-stone-950">{item.name}</h3>
                    {item.note && (
                      <p className="text-sm text-stone-600 mt-1">{item.note}</p>
                    )}
                  </div>
                  {isOwner && (
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Item Modal */}
        {showAddItem && isOwner && (
          <AddItemForm
            listId={listData.id}
            onClose={() => setShowAddItem(false)}
            onItemAdded={handleItemAdded}
          />
        )}
      </div>
    </div>
  );
}