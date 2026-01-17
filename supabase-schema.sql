-- Supabase Database Schema for Bookmark Manager
-- Copy and paste this SQL into Supabase SQL Editor

-- ==================== TABLES ====================

-- Links table
CREATE TABLE IF NOT EXISTS public.links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    category TEXT NOT NULL,
    sub_tags TEXT[] DEFAULT '{}',
    is_favorite BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tags table
CREATE TABLE IF NOT EXISTS public.tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==================== INDEXES ====================

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_links_user_id ON public.links(user_id);
CREATE INDEX IF NOT EXISTS idx_links_category ON public.links(category);
CREATE INDEX IF NOT EXISTS idx_links_created_at ON public.links(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tags_user_id ON public.tags(user_id);

-- ==================== ROW LEVEL SECURITY (RLS) ====================

-- Enable RLS
ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;

-- Links policies (Allow anonymous access for now)
CREATE POLICY "Allow anonymous read access on links" 
    ON public.links FOR SELECT 
    USING (true);

CREATE POLICY "Allow anonymous insert access on links" 
    ON public.links FOR INSERT 
    WITH CHECK (true);

CREATE POLICY "Allow anonymous update access on links" 
    ON public.links FOR UPDATE 
    USING (true);

CREATE POLICY "Allow anonymous delete access on links" 
    ON public.links FOR DELETE 
    USING (true);

-- Tags policies (Allow anonymous access for now)
CREATE POLICY "Allow anonymous read access on tags" 
    ON public.tags FOR SELECT 
    USING (true);

CREATE POLICY "Allow anonymous insert access on tags" 
    ON public.tags FOR INSERT 
    WITH CHECK (true);

CREATE POLICY "Allow anonymous update access on tags" 
    ON public.tags FOR UPDATE 
    USING (true);

CREATE POLICY "Allow anonymous delete access on tags" 
    ON public.tags FOR DELETE 
    USING (true);

-- ==================== FUNCTIONS ====================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_links_updated_at 
    BEFORE UPDATE ON public.links 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- ==================== COMMENTS ====================

COMMENT ON TABLE public.links IS 'Bookmark links with metadata';
COMMENT ON TABLE public.tags IS 'Category tags for organizing bookmarks';

-- ==================== SUCCESS ====================

SELECT 'Database schema created successfully! 🎉' as message;
