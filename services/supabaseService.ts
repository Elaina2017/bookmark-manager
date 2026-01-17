import { supabase, DbLinkItem } from '../lib/supabase.ts';
import { LinkItem } from '../types.ts';

// Convert DB format to App format
const dbToApp = (dbItem: DbLinkItem): LinkItem => ({
  id: dbItem.id,
  url: dbItem.url,
  title: dbItem.title,
  description: dbItem.description,
  imageUrl: dbItem.image_url,
  category: dbItem.category,
  subTags: dbItem.sub_tags,
  isFavorite: dbItem.is_favorite,
  createdAt: new Date(dbItem.created_at).getTime(),
});

// Convert App format to DB format
const appToDb = (item: LinkItem): Partial<DbLinkItem> => ({
  id: item.id,
  url: item.url,
  title: item.title,
  description: item.description,
  image_url: item.imageUrl,
  category: item.category,
  sub_tags: item.subTags || [],
  is_favorite: item.isFavorite || false,
  created_at: new Date(item.createdAt).toISOString(),
});

// ==================== LINKS ====================

export const fetchLinks = async (): Promise<LinkItem[]> => {
  try {
    const { data, error } = await supabase
      .from('links')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data ? data.map(dbToApp) : [];
  } catch (error) {
    console.error('Error fetching links:', error);
    return [];
  }
};

export const addLink = async (link: LinkItem): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('links')
      .insert([appToDb(link)]);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error adding link:', error);
    return false;
  }
};

export const updateLink = async (id: string, updates: Partial<LinkItem>): Promise<boolean> => {
  try {
    const dbUpdates: Partial<DbLinkItem> = {};
    
    if (updates.url !== undefined) dbUpdates.url = updates.url;
    if (updates.title !== undefined) dbUpdates.title = updates.title;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.imageUrl !== undefined) dbUpdates.image_url = updates.imageUrl;
    if (updates.category !== undefined) dbUpdates.category = updates.category;
    if (updates.subTags !== undefined) dbUpdates.sub_tags = updates.subTags;
    if (updates.isFavorite !== undefined) dbUpdates.is_favorite = updates.isFavorite;

    const { error } = await supabase
      .from('links')
      .update(dbUpdates)
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error updating link:', error);
    return false;
  }
};

export const deleteLink = async (id: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('links')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting link:', error);
    return false;
  }
};

// ==================== TAGS ====================

export const fetchTags = async (): Promise<string[]> => {
  try {
    const { data, error } = await supabase
      .from('tags')
      .select('name')
      .order('name', { ascending: true });

    if (error) throw error;
    return data ? data.map(t => t.name) : [];
  } catch (error) {
    console.error('Error fetching tags:', error);
    return [];
  }
};

export const addTag = async (tagName: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('tags')
      .insert([{ name: tagName }]);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error adding tag:', error);
    return false;
  }
};

export const deleteTag = async (tagName: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('tags')
      .delete()
      .eq('name', tagName);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error deleting tag:', error);
    return false;
  }
};

// ==================== SYNC ====================

export const syncFromLocalStorage = async (links: LinkItem[], tags: string[]): Promise<void> => {
  try {
    console.log('Syncing to Supabase...');
    
    // Sync tags
    for (const tag of tags) {
      await addTag(tag);
    }
    
    // Sync links
    for (const link of links) {
      await addLink(link);
    }
    
    console.log('Sync complete!');
  } catch (error) {
    console.error('Sync error:', error);
  }
};
