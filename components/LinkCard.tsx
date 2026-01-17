
import React, { useState } from 'react';
import { LinkItem } from '../types.ts';
import { PLACEHOLDER_IMAGE } from '../constants.ts';
import { TrashIcon, StarIcon } from './Icons.tsx';

interface LinkCardProps {
  item: LinkItem;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export const LinkCard: React.FC<LinkCardProps> = ({ item, onDelete, onToggleFavorite }) => {
  const [imgSrc, setImgSrc] = useState(item.imageUrl || PLACEHOLDER_IMAGE);

  const handleImageError = () => {
    // If google favicon fails, fallback to placeholder
    setImgSrc(PLACEHOLDER_IMAGE);
  };

  return (
    <div className="group relative flex flex-col items-center">
      <a 
        href={item.url} 
        target="_blank" 
        rel="noopener noreferrer"
        className="flex flex-col items-center w-full p-4 rounded-xl hover:bg-white/5 transition-all duration-200"
      >
        {/* Circular Logo Container */}
        <div className={`w-16 h-16 md:w-20 md:h-20 mb-3 rounded-full overflow-hidden bg-surface border shadow-lg group-hover:scale-105 transition-all duration-300 ${item.isFavorite ? 'border-yellow-400/50 shadow-yellow-500/10' : 'border-white/10 group-hover:shadow-purple-500/20 group-hover:border-purple-500/30'}`}>
          <img 
            src={imgSrc} 
            alt={item.title} 
            onError={handleImageError}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Title */}
        <h3 className="text-zinc-200 font-semibold text-sm text-center truncate w-full px-1" title={item.title}>
          {item.title}
        </h3>

        {/* Sub-tags */}
        {item.subTags && item.subTags.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1 mt-2 w-full px-1">
                {item.subTags.slice(0, 3).map((tag, idx) => (
                    <span key={idx} className="text-[10px] text-yellow-400 font-medium bg-yellow-400/10 px-1.5 py-0.5 rounded-md truncate max-w-full">
                        #{tag}
                    </span>
                ))}
            </div>
        )}
      </a>

      {/* Favorite Action - Top Left */}
      <button
        onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onToggleFavorite(item.id);
        }}
        className={`absolute top-1 left-1 z-50 p-2 rounded-full transition-all duration-200 cursor-pointer ${
            item.isFavorite 
            ? 'text-yellow-400 opacity-100' 
            : 'text-zinc-500 opacity-0 group-hover:opacity-100 hover:text-yellow-400 hover:bg-white/10'
        }`}
        title={item.isFavorite ? "Remove from favorites" : "Add to favorites"}
      >
        <StarIcon className="w-3.5 h-3.5" filled={item.isFavorite} />
      </button>

      {/* Delete Action - Top Right */}
      <button 
        onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onDelete(item.id);
        }}
        className="absolute top-1 right-1 z-50 text-zinc-400 hover:text-red-400 hover:bg-white/10 opacity-50 hover:opacity-100 transition-all rounded-full p-2 cursor-pointer"
        title="Remove"
      >
        <TrashIcon className="w-3 h-3" />
      </button>
    </div>
  );
};
