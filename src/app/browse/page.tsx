'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, Heart, MessageCircle, Eye, Search, Hash } from 'lucide-react';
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

type TagData = {
  id: string;
  name: string;
  color: string;
  _count: {
    lists: number;
  };
};

export default function BrowseListsPage() {
  const [lists, setLists] = useState<ListData[]>([]);
  const [tags, setTags] = useState<TagData[]>([]);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchLists();
    fetchTags();
  }, []);

  useEffect(() => {
    fetchLists();
  }, [selectedTag]);

  const fetchLists = async () => {
    try {
      let url = '/api/lists?public=true';
      if (selectedTag) {
        url += `&tag=${encodeURIComponent(selectedTag)}`;
      }
      
      const response = await fetch(url);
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

  const fetchTags = async () => {
    try {
      const response = await fetch('/api/tags');
      if (response.ok) {
        const data = await response.json();
        setTags(data.filter((tag: TagData) => tag._count.lists > 0)); // Only tags with lists
      }
    } catch (error) {
      console.error('Error fetching tags:', error);
    }
  };

  const filteredLists = lists.filter(list =>
    list.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (list.description && list.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-heading text-3xl font-bold text-stone-950 mb-4">
            Browse Public Lists
          </h1>
          <p className="text-stone-600 max-w-2xl mx-auto">
            Discover amazing ranked lists created by the community. Filter by tags or search for specific topics.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="card-brutal p-6 mb-8">
          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search lists..."
                className="w-full pl-10 pr-4 py-3 border-2 border-stone-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          {/* Tag Filter */}
          <div>
            <h3 className="font-bold text-stone-950 mb-3 flex items-center gap-2">
              <Hash className="w-4 h-4" />
              Filter by Tags
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedTag(null)}
                className={`px-3 py-1 text-sm rounded-full border-2 border-stone-950 transition-colors ${
                  selectedTag === null
                    ? 'bg-orange-500 text-white'
                    : 'bg-white text-stone-950 hover:bg-stone-50'
                }`}
              >
                All Lists
              </button>
              {tags.slice(0, 15).map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => setSelectedTag(selectedTag === tag.name ? null : tag.name)}
                  className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                    selectedTag === tag.name
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'hover:shadow-sm'
                  }`}
                  style={{
                    backgroundColor: selectedTag === tag.name ? '#f97316' : `${tag.color}20`,
                    borderColor: selectedTag === tag.name ? '#f97316' : tag.color,
                    color: selectedTag === tag.name ? 'white' : tag.color
                  }}
                >
                  #{tag.name} ({tag._count.lists})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Lists Grid */}
        {isLoading ? (
          <div className="text-center py-12">Loading lists...</div>
        ) : filteredLists.length === 0 ? (
          <div className="text-center py-12">
            <div className="card-brutal p-12">
              <Search className="w-16 h-16 text-stone-400 mx-auto mb-4" />
              <h3 className="font-heading text-xl font-bold text-stone-950 mb-2">
                No lists found
              </h3>
              <p className="text-stone-600 mb-6">
                {selectedTag 
                  ? `No public lists found with the tag "${selectedTag}"`
                  : searchQuery 
                    ? `No lists match your search "${searchQuery}"`
                    : "No public lists available yet"
                }
              </p>
              {(selectedTag || searchQuery) && (
                <button 
                  onClick={() => {
                    setSelectedTag(null);
                    setSearchQuery('');
                  }}
                  className="btn-brutal bg-orange-500 text-white"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="mb-4 text-stone-600">
              {filteredLists.length} list{filteredLists.length !== 1 ? 's' : ''} found
              {selectedTag && ` with tag "${selectedTag}"`}
              {searchQuery && ` matching "${searchQuery}"`}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredLists.map((list) => (
                <Link key={list.id} href={`/lists/${list.id}`}>
                  <div className="card-brutal p-6 hover:shadow-hard-lg transition-shadow cursor-pointer">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4 text-green-500" />
                        <span className="text-sm text-stone-600">Public</span>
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
                            +{list.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between pt-4 border-t-2 border-stone-950">
                      <div className="flex items-center gap-2">
                        {list.user.image && (
                          <img
                            src={list.user.image}
                            alt={list.user.username}
                            className="w-6 h-6 rounded-full border border-stone-300"
                          />
                        )}
                        <span className="text-sm text-stone-600">
                          {list.user.username}
                        </span>
                        <Calendar className="w-3 h-3 text-stone-400 ml-2" />
                        <span className="text-xs text-stone-500">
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
          </>
        )}
      </div>
    </div>
  );
}