'use client';

import { useState, useEffect, useId, useRef } from 'react';
import { X, Plus, Hash } from 'lucide-react';

type Tag = {
  id: string;
  name: string;
  color: string;
};

type TagSelectorProps = {
  selectedTags: string[];
  onTagsChange: (tags: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
};

export default function TagSelector({ selectedTags, onTagsChange, placeholder = "Add tags...", disabled = false }: TagSelectorProps) {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<Tag[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounced search for existing tags
  useEffect(() => {
    const searchTags = async () => {
      if (inputValue.trim().length < 2) {
        setSuggestions([]);
        return;
      }

      setIsLoading(true);
      try {
        const response = await fetch(`/api/tags?q=${encodeURIComponent(inputValue)}`);
        if (response.ok) {
          const tags = await response.json();
          // Filter out already selected tags
          const filteredTags = tags.filter((tag: Tag) => 
            !selectedTags.includes(tag.name)
          );
          setSuggestions(filteredTags);
        }
      } catch (error) {
        console.error('Error fetching tags:', error);
      } finally {
        setIsLoading(false);
      }
    };

    const debounceTimer = setTimeout(searchTags, 300);
    return () => clearTimeout(debounceTimer);
  }, [inputValue, selectedTags]);

  const addTag = (tagName: string) => {
    const cleanTag = tagName.trim().toLowerCase();
    if (cleanTag && !selectedTags.includes(cleanTag)) {
      onTagsChange([...selectedTags, cleanTag]);
    }
    setInputValue('');
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const removeTag = (tagName: string) => {
    onTagsChange(selectedTags.filter(tag => tag !== tagName));
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      addTag(inputValue);
    } else if (e.key === 'Backspace' && !inputValue && selectedTags.length > 0) {
      removeTag(selectedTags[selectedTags.length - 1]);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      inputRef.current?.blur();
    }
  };

  const handleSuggestionClick = (tag: Tag) => {
    addTag(tag.name);
  };

  return (
    <div className="relative">
      <label htmlFor={inputId} className="block text-sm font-bold text-stone-950 mb-2">
        Tags (Optional)
      </label>
      
      {/* Selected Tags */}
      <div className="flex flex-wrap gap-2 mb-3">
        {selectedTags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-800 text-sm rounded-full border border-orange-300"
          >
            <Hash className="w-3 h-3" />
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              disabled={disabled}
              aria-label={`Remove ${tag} tag`}
              className="ml-1 hover:text-orange-900"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>

      {/* Input Field */}
      <div className="relative">
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          disabled={disabled}
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setShowSuggestions(true);
          }}
          onKeyDown={handleInputKeyDown}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => {
            // Delay hiding suggestions to allow clicking on them
            setTimeout(() => setShowSuggestions(false), 150);
          }}
          placeholder={placeholder}
          className="w-full px-3 py-2 border-2 border-stone-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
          maxLength={30}
        />
        
        {/* Add Tag Button */}
        {inputValue.trim() && (
          <button
            type="button"
            onClick={() => addTag(inputValue)}
            disabled={disabled}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 text-orange-600 hover:text-orange-700"
            title="Add tag"
          >
            <Plus className="w-4 h-4" />
          </button>
        )}

        {/* Suggestions Dropdown */}
        {!disabled && showSuggestions && (inputValue.length >= 2 || suggestions.length > 0) && (
          <div className="absolute z-10 w-full mt-1 bg-white border-2 border-stone-950 rounded-lg shadow-lg max-h-48 overflow-y-auto">
            {isLoading ? (
              <div className="px-3 py-2 text-gray-500 text-sm">Loading...</div>
            ) : suggestions.length > 0 ? (
              suggestions.map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => handleSuggestionClick(tag)}
                  className="w-full text-left px-3 py-2 hover:bg-orange-50 flex items-center gap-2 border-b border-stone-200 last:border-b-0"
                >
                  <Hash className="w-3 h-3 text-stone-400" />
                  <span>{tag.name}</span>
                  {/* <span className="ml-auto text-xs text-stone-500">
                    {tag._count?.lists || 0} posts
                  </span> */}
                </button>
              ))
            ) : inputValue.length >= 2 ? (
              <button
                type="button"
                onClick={() => addTag(inputValue)}
                className="w-full text-left px-3 py-2 hover:bg-orange-50 flex items-center gap-2"
              >
                <Plus className="w-3 h-3 text-orange-500" />
                <span>Create &quot;{inputValue.trim()}&quot;</span>
              </button>
            ) : null}
          </div>
        )}
      </div>

      <p className="text-xs text-stone-600 mt-1">
        Type to search existing tags or create new ones. Press Enter to add.
      </p>
    </div>
  );
}