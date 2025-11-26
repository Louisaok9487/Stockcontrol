import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { InventoryItem, AppSettings } from '../types';

let supabase: SupabaseClient | null = null;

export const initSupabase = (url: string, key: string) => {
  if (url && key) {
    supabase = createClient(url, key);
  } else {
    supabase = null;
  }
};

const LOCAL_STORAGE_KEY = 'claycheck_inventory';

// --- Local Storage Implementation ---

const getLocalItems = (): InventoryItem[] => {
  const data = localStorage.getItem(LOCAL_STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

const saveLocalItems = (items: InventoryItem[]) => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
};

// --- Service Methods ---

export const getItems = async (settings: AppSettings): Promise<InventoryItem[]> => {
  if (settings.useSupabase && supabase) {
    try {
      const { data, error } = await supabase
        .from('inventory')
        .select('*')
        .order('updatedAt', { ascending: false }); // Note: Supabase implementation requires a table 'inventory'
      
      if (error) throw error;
      return (data as any[]).map(item => ({
          ...item,
          // Handle potential column name mismatches if user creates table differently
          // Assuming columns: id, name, description, quantity, image, category, updatedAt
          updatedAt: item.updatedAt || new Date(item.created_at).getTime()
      })) as InventoryItem[];
    } catch (e) {
      console.error("Supabase fetch error, falling back to local:", e);
      // Optional: fallback to local if online fails? For now, throw or return empty to indicate connection issue
      throw e;
    }
  } else {
    return getLocalItems();
  }
};

export const addItem = async (item: InventoryItem, settings: AppSettings): Promise<InventoryItem> => {
  if (settings.useSupabase && supabase) {
    // We store the base64 image in the text column for simplicity in this demo.
    // In production, use Supabase Storage buckets.
    const { data, error } = await supabase
      .from('inventory')
      .insert([item])
      .select();
      
    if (error) throw error;
    return data[0] as InventoryItem;
  } else {
    const items = getLocalItems();
    const newItems = [item, ...items];
    saveLocalItems(newItems);
    return item;
  }
};

export const updateItem = async (item: InventoryItem, settings: AppSettings): Promise<void> => {
  if (settings.useSupabase && supabase) {
    const { error } = await supabase
      .from('inventory')
      .update(item)
      .eq('id', item.id);
    if (error) throw error;
  } else {
    const items = getLocalItems();
    const index = items.findIndex(i => i.id === item.id);
    if (index !== -1) {
      items[index] = item;
      saveLocalItems(items);
    }
  }
};

export const deleteItem = async (id: string, settings: AppSettings): Promise<void> => {
  if (settings.useSupabase && supabase) {
    const { error } = await supabase
      .from('inventory')
      .delete()
      .eq('id', id);
    if (error) throw error;
  } else {
    const items = getLocalItems();
    const newItems = items.filter(i => i.id !== id);
    saveLocalItems(newItems);
  }
};
