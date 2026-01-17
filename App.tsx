
import React, { useState, useEffect } from 'react';
import { LinkItem } from './types.ts';
import { fetchUrlMetadata } from './services/urlService.ts';
import { AddLinkSection } from './components/AddLinkSection.tsx';
import { LinkCard } from './components/LinkCard.tsx';
import { TagManager } from './components/TagManager.tsx';
import { SparklesIcon, StarIcon } from './components/Icons.tsx';
import * as supabaseService from './services/supabaseService.ts';

const LINK_STORAGE_KEY = 'toolkit_items';
const TAG_STORAGE_KEY = 'toolkit_tags';

// Default tags if none exist
const INITIAL_TAGS = ['Design', 'Development', 'Productivity', 'Marketing', 'Reading', 'AI'];

const App: React.FC = () => {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showTagManager, setShowTagManager] = useState(false);
  const [useSupabase, setUseSupabase] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load Data from Supabase or LocalStorage
  useEffect(() => {
    const loadData = async () => {
      try {
        if (useSupabase) {
          console.log('Loading from Supabase...');
          const [fetchedLinks, fetchedTags] = await Promise.all([
            supabaseService.fetchLinks(),
            supabaseService.fetchTags()
          ]);

          if (fetchedLinks.length > 0 || fetchedTags.length > 0) {
            setLinks(fetchedLinks);
            setTags(fetchedTags.length > 0 ? fetchedTags : INITIAL_TAGS);
            console.log(`Loaded ${fetchedLinks.length} links and ${fetchedTags.length} tags from Supabase`);
          } else {
            // No data in Supabase, try to migrate from localStorage
            const savedLinks = localStorage.getItem(LINK_STORAGE_KEY);
            const savedTags = localStorage.getItem(TAG_STORAGE_KEY);

            if (savedLinks || savedTags) {
              console.log('Found local data, syncing to Supabase...');
              const localLinks = savedLinks ? JSON.parse(savedLinks) : [];
              const localTags = savedTags ? JSON.parse(savedTags) : INITIAL_TAGS;

              setLinks(localLinks);
              setTags(localTags);
              
              // Sync to Supabase in background
              await supabaseService.syncFromLocalStorage(localLinks, localTags);
            } else {
              // No data anywhere, use defaults
              setTags(INITIAL_TAGS);
              // Initialize default tags in Supabase
              for (const tag of INITIAL_TAGS) {
                await supabaseService.addTag(tag);
              }
            }
          }
        } else {
          // Fallback to localStorage only
          console.log('Loading from localStorage...');
          const savedLinks = localStorage.getItem(LINK_STORAGE_KEY);
          const savedTags = localStorage.getItem(TAG_STORAGE_KEY);

          if (savedLinks) {
            try {
              setLinks(JSON.parse(savedLinks));
            } catch (e) { console.error(e); }
          }

          if (savedTags) {
            try {
              setTags(JSON.parse(savedTags));
            } catch (e) { console.error(e); }
          } else {
            setTags(INITIAL_TAGS);
          }
        }
      } catch (error) {
        console.error('Error loading data:', error);
        console.log('Falling back to localStorage...');
        setUseSupabase(false);
        
        // Load from localStorage as fallback
        const savedLinks = localStorage.getItem(LINK_STORAGE_KEY);
        const savedTags = localStorage.getItem(TAG_STORAGE_KEY);

        if (savedLinks) {
          try {
            setLinks(JSON.parse(savedLinks));
          } catch (e) { console.error(e); }
        }

        if (savedTags) {
          try {
            setTags(JSON.parse(savedTags));
          } catch (e) { console.error(e); }
        } else {
          setTags(INITIAL_TAGS);
        }
      } finally {
        setIsLoaded(true);
      }
    };

    loadData();
  }, []);

  // LocalStorage backup (always keep local backup)
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(LINK_STORAGE_KEY, JSON.stringify(links));
      localStorage.setItem(TAG_STORAGE_KEY, JSON.stringify(tags));
    }
  }, [links, tags, isLoaded]);

  const handleAddLink = async (url: string, category: string, subTags: string[]) => {
    setIsProcessing(true);
    try {
      const metadata = await fetchUrlMetadata(url);

      const newItem: LinkItem = {
        id: crypto.randomUUID(),
        url,
        title: metadata.title,
        description: metadata.description,
        imageUrl: metadata.imageUrl,
        category: category, 
        subTags: subTags,
        isFavorite: false,
        createdAt: Date.now(),
      };

      // Add to Supabase
      if (useSupabase) {
        const success = await supabaseService.addLink(newItem);
        if (!success) {
          console.warn('Failed to add to Supabase, using local only');
        }
      }

      // Update local state
      setLinks(prev => [newItem, ...prev]);
    } catch (error) {
      console.error("Error adding link:", error);
      alert("Failed to process link.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteLink = async (id: string) => {
    // Delete from Supabase
    if (useSupabase) {
      const success = await supabaseService.deleteLink(id);
      if (!success) {
        console.warn('Failed to delete from Supabase');
      }
    }

    // Update local state
    setLinks(prev => prev.filter(item => item.id !== id));
  };

  const handleToggleFavorite = async (id: string) => {
    const link = links.find(l => l.id === id);
    if (!link) return;

    const newFavoriteState = !link.isFavorite;

    // Update in Supabase
    if (useSupabase) {
      const success = await supabaseService.updateLink(id, { isFavorite: newFavoriteState });
      if (!success) {
        console.warn('Failed to update in Supabase');
      }
    }

    // Update local state
    setLinks(prev => prev.map(item => 
      item.id === id ? { ...item, isFavorite: newFavoriteState } : item
    ));
  };

  const handleAddTag = async (tag: string) => {
    if (!tags.includes(tag)) {
      // Add to Supabase
      if (useSupabase) {
        const success = await supabaseService.addTag(tag);
        if (!success) {
          console.warn('Failed to add tag to Supabase');
        }
      }

      // Update local state
      setTags(prev => [...prev, tag].sort());
    }
  };

  const handleRemoveTag = async (tag: string) => {
    // Delete from Supabase
    if (useSupabase) {
      const success = await supabaseService.deleteTag(tag);
      if (!success) {
        console.warn('Failed to delete tag from Supabase');
      }
    }

    // Update local state
    setTags(prev => prev.filter(t => t !== tag));
  };

  const handleRemoveSubTag = (subTagToRemove: string) => {
    setLinks(prevLinks => prevLinks.map(link => ({
        ...link,
        subTags: link.subTags ? link.subTags.filter(t => t !== subTagToRemove) : []
    })));
  };

  const handleSyncToSupabase = async () => {
    if (!useSupabase) return;
    
    setIsSyncing(true);
    try {
      await supabaseService.syncFromLocalStorage(links, tags);
      alert('Successfully synced to Supabase! ✅');
    } catch (error) {
      console.error('Sync error:', error);
      alert('Failed to sync to Supabase ❌');
    } finally {
      setIsSyncing(false);
    }
  };

  if (!isLoaded) return null;

  const groupedLinks = links.reduce((acc, link) => {
    const key = tags.includes(link.category) ? link.category : 'Uncategorized';
    if (!acc[key]) acc[key] = [];
    acc[key].push(link);
    return acc;
  }, {} as Record<string, LinkItem[]>);

  const displayCategories = [...tags];
  if (groupedLinks['Uncategorized']?.length > 0) {
      displayCategories.push('Uncategorized');
  }

  const favoriteLinks = links.filter(l => l.isFavorite);
  const allSubTags = Array.from(new Set(links.flatMap(l => l.subTags || []))).sort();

  return (
    <div className="min-h-screen bg-background text-zinc-100 selection:bg-purple-500/30">
        
        {/* Header */}
        <header className="border-b border-white/5 bg-background/50 backdrop-blur-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-purple-900/20">
                        <SparklesIcon className="text-white w-5 h-5" />
                    </div>
                    <h1 className="font-bold text-xl tracking-tight">ToolKit</h1>
                    {useSupabase && (
                        <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-md border border-green-500/30">
                            ☁️ Cloud
                        </span>
                    )}
                </div>
                
                <div className="flex gap-2">
                    {useSupabase && (
                        <button 
                            onClick={handleSyncToSupabase}
                            disabled={isSyncing}
                            className="text-xs font-medium bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 px-3 py-1.5 rounded-lg transition-colors border border-blue-500/30 disabled:opacity-50"
                        >
                            {isSyncing ? '🔄 Syncing...' : '🔄 Sync Now'}
                        </button>
                    )}
                    <button 
                        onClick={() => setShowTagManager(true)}
                        className="text-xs font-medium bg-white/5 hover:bg-white/10 text-zinc-300 px-3 py-1.5 rounded-lg transition-colors border border-white/5"
                    >
                        Manage Tags
                    </button>
                </div>
            </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-12">
            
            {/* Hero / Input Section */}
            <div className="text-center mb-12">
                <h2 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-500 mb-4">
                    Organize your AI Workflow
                </h2>
                <p className="text-zinc-400 max-w-lg mx-auto mb-8">
                    Add tools, auto-fetch logos, and tag them for quick access.
                    {useSupabase && <span className="text-green-400"> Now synced to cloud! ☁️</span>}
                </p>
                <AddLinkSection 
                    onAdd={handleAddLink} 
                    isProcessing={isProcessing} 
                    existingCategories={tags}
                />
            </div>

            {/* Empty State */}
            {links.length === 0 && !isProcessing && (
                <div className="text-center py-20 border border-dashed border-white/10 rounded-2xl bg-white/5">
                    <p className="text-zinc-500">Your dashboard is empty. Add a link above to get started.</p>
                </div>
            )}

            {/* Grid Layout */}
            <div className="space-y-12">

                {/* Favorites Section */}
                {favoriteLinks.length > 0 && (
                    <div className="animate-fade-in-up">
                        <div className="flex items-center gap-2 mb-6 text-yellow-400">
                            <StarIcon className="w-5 h-5" filled />
                            <h3 className="text-lg font-bold text-white">Favorites</h3>
                            <div className="h-[1px] flex-1 bg-gradient-to-r from-yellow-500/30 to-transparent ml-2"></div>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 gap-4">
                            {favoriteLinks.map(link => (
                                <LinkCard 
                                    key={`fav-${link.id}`} 
                                    item={link} 
                                    onDelete={handleDeleteLink} 
                                    onToggleFavorite={handleToggleFavorite}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* Normal Categories */}
                {displayCategories.map(category => {
                    const categoryLinks = groupedLinks[category];
                    if (!categoryLinks || categoryLinks.length === 0) return null;

                    return (
                        <div key={category} className="animate-fade-in-up">
                            <div className="flex items-center gap-3 mb-6">
                                <h3 className="text-lg font-semibold text-white">{category}</h3>
                                <span className="text-xs text-zinc-600 bg-white/5 px-2 py-1 rounded-full border border-white/5">
                                    {categoryLinks.length}
                                </span>
                                <div className="h-[1px] flex-1 bg-gradient-to-r from-white/10 to-transparent"></div>
                            </div>
                            
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 gap-4">
                                {categoryLinks.map(link => (
                                    <LinkCard 
                                        key={link.id} 
                                        item={link} 
                                        onDelete={handleDeleteLink} 
                                        onToggleFavorite={handleToggleFavorite}
                                    />
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </main>
        
        <footer className="border-t border-white/5 py-8 mt-12 text-center text-zinc-600 text-sm">
            <p>&copy; {new Date().getFullYear()} ToolKit AI Dashboard. 
                {useSupabase && <span className="text-green-400"> Powered by Supabase ☁️</span>}
            </p>
        </footer>

        {/* Tag Manager Modal */}
        {showTagManager && (
            <TagManager 
                tags={tags}
                subTags={allSubTags}
                onAddTag={handleAddTag}
                onRemoveTag={handleRemoveTag}
                onRemoveSubTag={handleRemoveSubTag}
                onClose={() => setShowTagManager(false)}
            />
        )}
    </div>
  );
};

export default App;
