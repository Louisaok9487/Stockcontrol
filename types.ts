export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  quantity: number;
  image: string; // Base64 string
  category?: string;
  updatedAt: number;
}

export interface AppSettings {
  supabaseUrl: string;
  supabaseKey: string;
  useSupabase: boolean;
}