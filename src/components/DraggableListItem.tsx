'use client';

import { useState } from 'react';
import { Trash2, GripVertical } from 'lucide-react';

type ListItem = {
  id: string;
  name: string;
  image?: string;
  note?: string;
  position: number;
};

type DraggableListItemProps = {
  item: ListItem;
  index: number;
  isOwner: boolean;
  onDelete: (itemId: string) => void;
  onDragStart: (e: React.DragEvent, index: number) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragEnter: (index: number) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent, dropIndex: number) => void;
  isDragOver: boolean;
};

export default function DraggableListItem({
  item,
  index,
  isOwner,
  onDelete,
  onDragStart,
  onDragOver,
  onDragEnter,
  onDragLeave,
  onDrop,
  isDragOver
}: DraggableListItemProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragStart = (e: React.DragEvent) => {
    setIsDragging(true);
    onDragStart(e, index);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    onDragOver(e);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    onDrop(e, index);
  };

  return (
    <div 
      className={`flex items-center gap-2 p-2 sm:gap-4 sm:p-4 border-2 border-stone-950 rounded-lg bg-white transition-all duration-200 ${
        isDragging ? 'opacity-50 scale-95 rotate-1' : ''
      } ${
        isDragOver ? 'border-orange-500 bg-orange-50 shadow-lg scale-105' : ''
      } ${
        isOwner ? 'hover:shadow-md cursor-move' : 'hover:shadow-sm'
      }`}
      draggable={isOwner}
      role={isOwner ? "listitem" : "listitem"}
      aria-label={`${item.name}, rank ${index + 1}${isOwner ? ', draggable' : ''}`}
      tabIndex={isOwner ? 0 : -1}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOver}
      onDragEnter={() => onDragEnter(index)}
      onDragLeave={onDragLeave}
      onDrop={handleDrop}
    >
      {isOwner && (
        <div className="flex flex-col items-center text-stone-400 hover:text-stone-600 cursor-grab active:cursor-grabbing select-none">
          <GripVertical className="w-4 h-4" />
          <span className="text-xs font-medium">drag</span>
        </div>
      )}
      
      <div className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
        {index + 1}
      </div>
      
      {item.image && (
        <img
          src={item.image}
          alt={item.name}
          className="w-10 h-10 sm:w-16 sm:h-16 object-cover rounded-lg border-2 border-stone-950 flex-shrink-0"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      )}
      
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-stone-950 truncate">{item.name}</h3>
        {item.note && (
          <p className="text-sm text-stone-600 mt-1 line-clamp-2">{item.note}</p>
        )}
      </div>
      
      {isOwner && (
        <button
          onClick={() => onDelete(item.id)}
          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
          title="Delete item"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}