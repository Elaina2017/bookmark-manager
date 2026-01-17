
export interface LinkItem {
  id: string;
  url: string;
  title: string;
  description: string;
  imageUrl: string;
  category: string; // Main Category (Grouping)
  subTags?: string[]; // Nested tags (e.g., "AI", "Free")
  isFavorite?: boolean; // New: Favorite status
  createdAt: number;
}

export interface MetadataResult {
  title: string;
  description: string;
  imageUrl: string;
}

// Keeping this solely to prevent breaking imports if referenced elsewhere, 
// though we use dynamic strings now.
export enum Category {
  Coding = 'Coding',
  Writing = 'Writing',
  Design = 'Design',
  Productivity = 'Productivity',
  Marketing = 'Marketing',
  Other = 'Other',
}
