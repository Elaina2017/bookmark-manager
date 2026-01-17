import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials not found. Using localStorage fallback.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface DbLinkItem {
  id: string;
  user_id?: string;
  url: string;
  title: string;
  description: string;
  image_url: string;
  category: string;
  sub_tags: string[];
  is_favorite: boolean;
  created_at: string;
}

export interface DbTag {
  id: string;
  user_id?: string;
  name: string;
  created_at: string;
}
