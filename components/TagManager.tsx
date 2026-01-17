
import React, { useState } from 'react';
import { TrashIcon } from './Icons.tsx';

interface TagManagerProps {
  tags: string[];
  subTags: string[];
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  onRemoveSubTag: (tag: string) => void;
  onClose: () => void;
}

type Tab = 'categories' | 'subtags';

export const TagManager: React.FC<TagManagerProps> = ({ tags, subTags, onAddTag, onRemoveTag, onRemoveSubTag, onClose }) => {
  const [activeTab, setActiveTab] = useState<Tab>('categories');
  const [newTag, setNewTag] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTag.trim()) return;
    
    // Only allow adding main categories globally. Sub-tags are usually added via the link input,
    // but we could allow adding them here if needed. For now, following logic that we primarily "manage" (delete) them here.
    if (activeTab === 'categories') {
        onAddTag(newTag.trim());
        setNewTag('');
    }
  };

  const handleRemove = (item: string) => {
      if (activeTab === 'categories') {
          onRemoveTag(item);
      } else {
          onRemoveSubTag(item);
      }
  };

  const currentList = activeTab === 'categories' ? tags : subTags;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-zinc-900 border border-white/10 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-in-up flex flex-col max-h-[80vh]">
        <div className="p-6 border-b border-white/5 flex justify-between items-center shrink-0">
            <h2 className="text-xl font-bold text-white">Manage Tags</h2>
            <button onClick={onClose} className="text-zinc-500 hover:text-white">✕</button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/5 bg-zinc-950/30 shrink-0">
            <button 
                onClick={() => setActiveTab('categories')}
                className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'categories' ? 'text-white border-b-2 border-purple-500 bg-white/5' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
                Categories
            </button>
            <button 
                onClick={() => setActiveTab('subtags')}
                className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'subtags' ? 'text-white border-b-2 border-purple-500 bg-white/5' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
                Sub-tags
            </button>
        </div>
        
        <div className="p-6 flex-1 overflow-hidden flex flex-col">
            {activeTab === 'categories' && (
                <form onSubmit={handleSubmit} className="flex gap-2 mb-6 shrink-0">
                    <input 
                        type="text" 
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        placeholder="New category name..."
                        className="flex-1 bg-zinc-950 border border-white/10 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-purple-500"
                    />
                    <button type="submit" className="bg-white text-black px-4 py-2 rounded-lg text-sm font-medium hover:bg-zinc-200">
                        Add
                    </button>
                </form>
            )}

            {activeTab === 'subtags' && (
                <div className="mb-4 text-xs text-zinc-500 bg-yellow-500/10 border border-yellow-500/20 p-3 rounded-lg">
                    Deleting a sub-tag will remove it from all links that currently use it.
                </div>
            )}

            <div className="space-y-2 overflow-y-auto pr-2 flex-1 custom-scrollbar">
                {currentList.map(item => (
                    <div key={item} className="flex items-center justify-between p-3 bg-white/5 rounded-lg transition-colors">
                        <span className={`text-sm font-medium ${activeTab === 'subtags' ? 'text-yellow-400' : 'text-zinc-200'}`}>
                            {activeTab === 'subtags' ? '#' : ''}{item}
                        </span>
                        <button 
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleRemove(item);
                            }}
                            className="text-zinc-500 hover:text-red-400 p-2 transition-colors cursor-pointer"
                            title="Delete"
                        >
                            <TrashIcon className="w-4 h-4" />
                        </button>
                    </div>
                ))}
                {currentList.length === 0 && (
                    <p className="text-zinc-500 text-center text-sm py-4">
                        No {activeTab === 'categories' ? 'categories' : 'sub-tags'} found.
                    </p>
                )}
            </div>
        </div>
        
        <div className="p-4 bg-zinc-950/50 border-t border-white/5 text-right shrink-0">
            <button onClick={onClose} className="text-zinc-400 hover:text-white text-sm font-medium px-4">Done</button>
        </div>
      </div>
    </div>
  );
};
