import React, { useState, useEffect } from 'react';
import { InventoryItem, AppSettings } from './types';
import * as inventoryService from './services/inventoryService';
import ItemCard from './components/ItemCard';
import AddEditModal from './components/AddEditModal';
import SettingsModal from './components/SettingsModal';
import { Plus, Settings, Search, PackageOpen } from 'lucide-react';

const DEFAULT_SETTINGS: AppSettings = {
  supabaseUrl: 'https://vqaqiwfkwtgkbcccmhag.supabase.co',
  supabaseKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZxYXFpd2Zrd3Rna2JjY2NtaGFnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI3MTYwNTYsImV4cCI6MjA2ODI5MjA1Nn0.swbrvzUL0VxumglJO0153qAK7A_VM-Gx6j6X7TZ51Do',
  useSupabase: true,
};

const App: React.FC = () => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('claycheck_settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      // If saved settings exist but have no URL (old default), automatically upgrade to embedded credentials
      if (!parsed.supabaseUrl && DEFAULT_SETTINGS.supabaseUrl) {
        return DEFAULT_SETTINGS;
      }
      return parsed;
    }
    return DEFAULT_SETTINGS;
  });

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | undefined>(undefined);

  // Initialize DB connection when settings change
  useEffect(() => {
    inventoryService.initSupabase(settings.supabaseUrl, settings.supabaseKey);
    localStorage.setItem('claycheck_settings', JSON.stringify(settings));
    fetchItems();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await inventoryService.getItems(settings);
      setItems(data);
    } catch (error) {
      console.error("Failed to fetch items", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveItem = async (item: InventoryItem) => {
    try {
      if (editingItem) {
        await inventoryService.updateItem(item, settings);
        setItems(prev => prev.map(i => i.id === item.id ? item : i));
      } else {
        const newItem = await inventoryService.addItem(item, settings);
        setItems(prev => [newItem, ...prev]);
      }
    } catch (error) {
      console.error("Save failed", error);
      alert("Failed to save item. Check your database connection or try local mode.");
      throw error;
    }
  };

  const handleUpdateQuantity = async (item: InventoryItem, delta: number) => {
    // This is now only called when the user confirms the change in ItemCard
    const newItem = { ...item, quantity: Math.max(0, item.quantity + delta) };
    
    // Optimistic UI update
    setItems(prev => prev.map(i => i.id === item.id ? newItem : i));
    
    try {
      await inventoryService.updateItem(newItem, settings);
    } catch (error) {
      console.error("Update failed", error);
      // Revert on failure
      setItems(prev => prev.map(i => i.id === item.id ? item : i));
    }
  };

  const handleDelete = async (item: InventoryItem) => {
    // We removed the window.confirm here because the modal handles the UI confirmation now
    setItems(prev => prev.filter(i => i.id !== item.id));
    try {
      await inventoryService.deleteItem(item.id, settings);
    } catch (error) {
       console.error("Delete failed", error);
       fetchItems(); // Sync back
    }
  };

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img 
                src="https://raw.githubusercontent.com/Louisaok9487/rainbowclayartweb/main/images/logo.png" 
                alt="Logo" 
                className="w-10 h-10 object-contain"
            />
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Stock Control</h1>
          </div>
          <button 
            onClick={() => setIsSettingsModalOpen(true)}
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
          >
            <Settings className="w-6 h-6" />
          </button>
        </div>
        
        {/* Search Bar */}
        <div className="max-w-6xl mx-auto px-4 pb-3">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                    type="text" 
                    placeholder="Search stock..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-100 border-transparent focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 rounded-xl outline-none transition-all text-sm shadow-inner"
                />
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mb-4"></div>
            <p>Loading inventory...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-300">
                <PackageOpen className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700">No items found</h3>
            <p className="text-gray-500 max-w-xs mt-2">
              {searchTerm ? "Try a different search term." : "Get started by adding your first clay, glaze, or tool."}
            </p>
            {!searchTerm && (
                <button 
                    onClick={() => { setEditingItem(undefined); setIsAddModalOpen(true); }}
                    className="mt-6 px-6 py-2 bg-indigo-600 text-white font-medium rounded-full shadow-lg shadow-indigo-200 hover:shadow-xl hover:-translate-y-0.5 transition-all"
                >
                    Add First Item
                </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredItems.map(item => (
              <ItemCard 
                key={item.id} 
                item={item} 
                onUpdateQuantity={handleUpdateQuantity}
                onEdit={(i) => { setEditingItem(i); setIsAddModalOpen(true); }}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <button
        onClick={() => { setEditingItem(undefined); setIsAddModalOpen(true); }}
        className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-xl shadow-indigo-300 hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all flex items-center justify-center z-20"
      >
        <Plus className="w-8 h-8" />
      </button>

      {/* Modals */}
      <AddEditModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSave={handleSaveItem}
        onDelete={handleDelete}
        editingItem={editingItem}
        settings={settings}
      />

      <SettingsModal 
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        settings={settings}
        onSave={setSettings}
      />
    </div>
  );
};

export default App;