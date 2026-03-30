'use client';

import { Hash } from 'lucide-react';

type TagProps = {
  name: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  className?: string;
};

export default function Tag({ name, color = '#6B7280', size = 'sm', onClick, className = '' }: TagProps) {
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm', 
    lg: 'px-4 py-2 text-base'
  };

  const iconSizes = {
    sm: 'w-2.5 h-2.5',
    md: 'w-3 h-3',
    lg: 'w-4 h-4'
  };

  return (
    <span 
      className={`
        inline-flex items-center gap-1 rounded-full border font-medium transition-colors
        ${sizeClasses[size]} 
        ${onClick ? 'cursor-pointer hover:shadow-sm' : ''}
        ${className}
      `}
      style={{
        backgroundColor: `${color}20`, // 20% opacity
        borderColor: color,
        color: color
      }}
      onClick={onClick}
    >
      <Hash className={iconSizes[size]} />
      {name}
    </span>
  );
}