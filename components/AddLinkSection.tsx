
import React, { useState } from 'react';
import { PlusIcon, LoaderIcon } from './Icons.tsx';

interface AddLinkSectionProps {
  onAdd: (url: string, category: string, subTags: string[]) => Promise<void>;
  isProcessing: boolean;
  existingCategories: string[];
}

export const AddLinkSection: React.FC<AddLinkSectionProps> = ({ onAdd, isProcessing, existingCategories }) => {
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState(existingCategories[0] || '');
  const [subTagsInput, setSubTagsInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Ensure category is selected if available and not set
  React.useEffect(() => {
    if (!category && existingCategories.length > 0) {
        setCategory(existingCategories[0]);
    }
  }, [existingCategories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    try {
      new URL(url);
    } catch {
      setError('Please enter a valid URL');
      return;
    }

    if (!category.trim()) {
      setError('Please select or create a category first');
      return;
    }

    setError(null);

    // Process sub-tags
    const subTags = subTagsInput
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);

    await onAdd(url, category.trim(), subTags);
    setUrl('');
    setSubTagsInput('');
  };

  return (
    <div className="w-full max-w-3xl mx-auto mb-12">
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative bg-surface rounded-xl border border-white/10 p-1">
          <form onSubmit={handleSubmit} className="flex flex-col md:flex-row items-stretch gap-2 p-1">
            
            {/* URL Input */}
            <div className="flex-[2] relative">
                <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full h-full bg-transparent text-white placeholder-zinc-500 px-4 py-3 outline-none rounded-lg text-sm"
                    disabled={isProcessing}
                />
            </div>

            <div className="hidden md:block w-[1px] bg-white/10 my-2"></div>

            {/* Category Select (Swapped Position) */}
            <div className="w-full md:w-48 relative bg-zinc-900/50 md:bg-transparent rounded-lg">
                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-full bg-transparent text-white px-4 py-3 outline-none rounded-lg text-sm appearance-none cursor-pointer"
                    disabled={isProcessing || existingCategories.length === 0}
                >
                    {existingCategories.length === 0 ? (
                        <option value="">No Categories</option>
                    ) : (
                        existingCategories.map((cat) => (
                            <option key={cat} value={cat} className="bg-zinc-900">{cat}</option>
                        ))
                    )}
                </select>
                {/* Custom chevron */}
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6"/></svg>
                </div>
            </div>

            <div className="hidden md:block w-[1px] bg-white/10 my-2"></div>

            {/* Sub-tags Input (Swapped Position) */}
            <div className="flex-1 relative">
                <input
                    type="text"
                    value={subTagsInput}
                    onChange={(e) => setSubTagsInput(e.target.value)}
                    placeholder="Sub-tags (comma separated)"
                    className="w-full h-full bg-transparent text-white placeholder-zinc-500 px-4 py-3 outline-none rounded-lg text-sm"
                    disabled={isProcessing}
                />
            </div>
            
            <button
              type="submit"
              disabled={isProcessing || !url || !category}
              className={`
                px-6 py-3 rounded-lg font-medium text-sm flex justify-center items-center gap-2 transition-all shrink-0
                ${isProcessing 
                    ? 'bg-zinc-800 text-zinc-400 cursor-not-allowed' 
                    : 'bg-white text-black hover:bg-zinc-200'
                }
              `}
            >
              {isProcessing ? <LoaderIcon className="w-4 h-4 animate-spin" /> : <PlusIcon className="w-4 h-4" />}
              <span className="md:hidden">Add Link</span>
            </button>
          </form>
        </div>
      </div>
      
      {error && (
        <p className="text-red-400 text-xs mt-2 ml-1 animate-pulse text-center md:text-left">
            {error}
        </p>
      )}
    </div>
  );
};
