'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { Calendar, Heart, MessageCircle, Eye, EyeOff, Plus, Upload, Pencil } from 'lucide-react';
import AddItemForm from '@/components/AddItemForm';
import EditListForm, { type ListDetails } from '@/components/EditListForm';
import ImportItemsForm from '@/components/ImportItemsForm';
import DraggableListItem from '@/components/DraggableListItem';
import Tag from '@/components/Tag';

type ListData = {
  id: string;
  title: string;
  description: string | null;
  isPublic: boolean;
  createdAt: string;
  userId: string; // Add userId to check ownership
  user: {
    username: string;
    image?: string;
    firebaseUid: string | null;
  };
  items: {
    id: string;
    name: string;
    image?: string;
    note?: string;
    position: number;
  }[];
  tags: {
    tag: {
      id: string;
      name: string;
      color: string;
    };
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
  const [showImportItems, setShowImportItems] = useState(false);
  const [showEditList, setShowEditList] = useState(false);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [dragStartIndex, setDragStartIndex] = useState<number | null>(null);
  const [isReordering, setIsReordering] = useState(false);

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

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDragStartIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (index: number) => {
    if (dragStartIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = async (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    
    if (dragStartIndex === null || dragStartIndex === dropIndex || !listData) {
      setDragStartIndex(null);
      setDragOverIndex(null);
      return;
    }

    setIsReordering(true);
    
    try {
      // Create new order
      const newItems = [...listData.items];
      const [movedItem] = newItems.splice(dragStartIndex, 1);
      newItems.splice(dropIndex, 0, movedItem);
      
      // Update UI optimistically
      setListData({
        ...listData,
        items: newItems
      });

      // Get auth token
      const { getIdToken } = await import('firebase/auth');
      const { auth } = await import('@/lib/firebaseClient');
      const token = await getIdToken(auth.currentUser!);
      
      // Send reorder request
      const response = await fetch(`/api/lists/${params.id}/reorder`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          itemIds: newItems.map(item => item.id),
          idToken: token,
        }),
      });

      if (!response.ok) {
        // Revert on error
        fetchList();
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (error) {
      // Revert on error
      fetchList();
      console.error('Error reordering items:', error);
      alert('Failed to reorder items. Please try again.');
    } finally {
      setIsReordering(false);
      setDragStartIndex(null);
      setDragOverIndex(null);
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

  const isOwner = !!user && user.id === listData.user.firebaseUid;

  return (
    <div className="min-h-screen py-8 sm:py-12 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* List Header */}
        <div className="card-brutal p-4 sm:p-8 mb-8">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:justify-between mb-6">
            <div className="flex-1 min-w-0">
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
              <h1 className="font-heading text-3xl font-bold text-stone-950 mb-2 break-words">
                {listData.title}
              </h1>
              {listData.description && (
                <p className="text-stone-600 mb-4">{listData.description}</p>
              )}
              
              {/* Tags */}
              {listData.tags && listData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {listData.tags.map(({ tag }) => (
                    <Tag
                      key={tag.id}
                      name={tag.name}
                      color={tag.color}
                      size="md"
                    />
                  ))}
                </div>
              )}
            </div>
            {isOwner && (
              <button type="button" onClick={() => setShowEditList(true)} className="btn-brutal bg-stone-200 text-stone-950 flex items-center gap-2">
                <Pencil className="w-4 h-4" />
                Edit List
              </button>
            )}
          </div>

          {/* List Meta */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-stone-950 pt-4">
            <div className="flex flex-wrap items-center gap-4 min-w-0">
              <div className="flex items-center gap-2">
                {listData.user.image && (
                  <img
                    src={listData.user.image}
                    alt={listData.user.username}
                    className="w-8 h-8 rounded-full border-2 border-stone-950"
                  />
                )}
                <span className="font-medium text-stone-950 break-all">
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
        <div className="card-brutal p-4 sm:p-8">
          <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
            <div>
              <h2 className="font-heading text-xl font-bold">
                Ranked Items ({listData.items.length})
              </h2>
              {isOwner && listData.items.length > 0 && (
                <p className="text-sm text-stone-600 mt-1">
                  💡 Drag items to reorder your ranking
                </p>
              )}
            </div>
            {isOwner && (
              <div className="flex flex-wrap gap-3 sm:justify-end">
                <button onClick={() => setShowImportItems(true)} className="btn-brutal bg-stone-200 text-stone-950 flex flex-1 sm:flex-none items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Import Items
                </button>
                <button onClick={() => setShowAddItem(true)} className="btn-brutal bg-orange-500 text-white flex flex-1 sm:flex-none items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add Item
                </button>
              </div>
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
            <div className={`space-y-4 transition-opacity duration-300 ${isReordering ? 'opacity-75' : ''}`}>
              {isOwner && isReordering && (
                <div className="text-center text-orange-600 text-sm mb-4 animate-pulse">
                  🔄 Updating ranking order...
                </div>
              )}
              {listData.items.map((item, index) => (
                <DraggableListItem
                  key={item.id}
                  item={item}
                  index={index}
                  isOwner={isOwner}
                  onDelete={handleDeleteItem}
                  onDragStart={handleDragStart}
                  onDragOver={handleDragOver}
                  onDragEnter={handleDragEnter}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  isDragOver={dragOverIndex === index}
                />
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
        {showImportItems && isOwner && (
          <ImportItemsForm
            listId={listData.id}
            onClose={() => setShowImportItems(false)}
            onItemsImported={handleItemAdded}
          />
        )}
        {showEditList && isOwner && (
          <EditListForm
            key={listData.id}
            listId={listData.id}
            list={listData}
            onClose={() => setShowEditList(false)}
            onSaved={(updated: ListDetails) => setListData(current => current ? { ...current, ...updated } : current)}
          />
        )}
      </div>
    </div>
  );
}