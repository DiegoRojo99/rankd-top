'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import Link from 'next/link';
import { Calendar, Heart, MessageCircle, Eye, EyeOff, Plus, ListOrdered } from 'lucide-react';
import Tag from '@/components/Tag';

type ListData = {
  id: string;
  title: string;
  description?: string;
  isPublic: boolean;
  createdAt: string;
  user: {
    username: string;
    image?: string;
  };
  tags: {
    tag: {
      id: string;
      name: string;
      color: string;
    };
  }[];
  _count: {
    items: number;
    likes: number;
  };
};

export default function MyListsPage() {
  const { user, loading } = useUser();
  const [lists, setLists] = useState<ListData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchMyLists();
    }
  }, [user]);

  const fetchMyLists = async () => {
    try {
      const response = await fetch(`/api/lists?userId=${user?.id}`);
      if (response.ok) {
        const data = await response.json();
        setLists(data);
      }
    } catch (error) {
      console.error('Error fetching lists:', error);
    } finally {
      setIsLoading(false);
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
          <p className="text-stone-600 mb-6">Please log in to view your lists.</p>
          <Link
            href="/login"
            className="btn-brutal bg-orange-500 text-white"
          >
            Log in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-heading text-3xl font-bold text-stone-950 mb-2">
              My Lists
            </h1>
            <p className="text-stone-600">
              Create and manage your ranked lists
            </p>
          </div>
          <Link 
            href="/create-list"
            className="btn-brutal bg-orange-500 text-white flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create New List
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-12">Loading your lists...</div>
        ) : lists.length === 0 ? (
          <div className="text-center py-12">
            <div className="card-brutal p-12">
              <ListOrdered className="w-16 h-16 text-stone-400 mx-auto mb-4" />
              <h3 className="font-heading text-xl font-bold text-stone-950 mb-2">
                No lists yet
              </h3>
              <p className="text-stone-600 mb-6">
                Create your first ranked list to get started!
              </p>
              <Link 
                href="/create-list"
                className="btn-brutal bg-orange-500 text-white inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Create Your First List
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lists.map((list) => (
              <Link key={list.id} href={`/lists/${list.id}`}>
                <div className="card-brutal p-6 hover:shadow-hard-lg transition-shadow cursor-pointer">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      {list.isPublic ? (
                        <Eye className="w-4 h-4 text-green-500" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-stone-500" />
                      )}
                      <span className="text-sm text-stone-600">
                        {list.isPublic ? 'Public' : 'Private'}
                      </span>
                    </div>
                    <div className="text-sm text-stone-600">
                      {list._count.items} items
                    </div>
                  </div>
                  
                  <h3 className="font-heading text-lg font-bold text-stone-950 mb-2 line-clamp-2">
                    {list.title}
                  </h3>
                  
                  {list.description && (
                    <p className="text-stone-600 text-sm mb-4 line-clamp-2">
                      {list.description}
                    </p>
                  )}
                  
                  {/* Tags */}
                  {list.tags && list.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                      {list.tags.slice(0, 3).map(({ tag }) => (
                        <Tag
                          key={tag.id}
                          name={tag.name}
                          color={tag.color}
                          size="sm"
                        />
                      ))}
                      {list.tags.length > 3 && (
                        <span className="text-xs text-stone-500 px-2 py-1">
                          +{list.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between pt-4 border-t-2 border-stone-950">
                    <div className="flex items-center gap-2 text-stone-600">
                      <Calendar className="w-4 h-4" />
                      <span className="text-xs">
                        {new Date(list.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-stone-600">
                        <Heart className="w-4 h-4" />
                        <span className="text-xs">{list._count.likes}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}