import React, { useState, useEffect } from 'react';
import { InventoryItem } from '../types';
import { Plus, Minus, Edit2, Check, RotateCcw } from 'lucide-react';

interface ItemCardProps {
  item: InventoryItem;
  onUpdateQuantity: (item: InventoryItem, delta: number) => void;
  onEdit: (item: InventoryItem) => void;
  onDelete: (item: InventoryItem) => void;
}

const ItemCard: React.FC<ItemCardProps> = ({ item, onUpdateQuantity, onEdit, onDelete }) => {
  const [draftQuantity, setDraftQuantity] = useState(item.quantity);
  const [isDirty, setIsDirty] = useState(false);

  // Sync draft quantity if actual item quantity changes from outside
  useEffect(() => {
    if (!isDirty) {
        setDraftQuantity(item.quantity);
    }
  }, [item.quantity, isDirty]);

  const handleStockChange = (delta: number) => {
    setDraftQuantity(prev => Math.max(0, prev + delta));
    setIsDirty(true);
  };

  const saveStockChange = (e: React.MouseEvent) => {
    e.stopPropagation();
    const delta = draftQuantity - item.quantity;
    if (delta !== 0) {
        onUpdateQuantity(item, delta);
    }
    setIsDirty(false);
  };

  const cancelStockChange = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDraftQuantity(item.quantity);
    setIsDirty(false);
  };

  // Determine stock level color or dirty state color
  const stockColor = isDirty 
    ? 'text-indigo-600 bg-indigo-50 border-indigo-200 ring-2 ring-indigo-100' 
    : draftQuantity === 0 
      ? 'text-red-600 bg-red-50 border-red-200' 
      : draftQuantity <= 2 
        ? 'text-amber-600 bg-amber-50 border-amber-200' 
        : 'text-green-600 bg-green-50 border-green-200';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full transition-all hover:shadow-md">
      {/* Image Area */}
      <div className="relative h-32 w-full bg-gray-100 overflow-hidden group flex-shrink-0 cursor-pointer" onClick={() => onEdit(item)}>
        <img 
          src={item.image} 
          alt={item.name} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
        />
        <div className="absolute top-2 right-2 flex gap-2">
            <button 
                onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                className="p-1.5 bg-white/90 rounded-full shadow-sm hover:bg-white text-gray-700 backdrop-blur-sm"
            >
                <Edit2 className="w-3 h-3" />
            </button>
        </div>
      </div>

      <div className="p-3 flex flex-col flex-grow">
        {/* Category & Title */}
        <div className="mb-1">
            {item.category && (
                <span className="inline-block px-1.5 py-0.5 bg-gray-100 text-gray-500 text-[10px] font-semibold rounded uppercase tracking-wider mb-1">
                    {item.category}
                </span>
            )}
            <h3 className="font-bold text-gray-800 text-base leading-tight line-clamp-1">{item.name}</h3>
        </div>
        
        {/* Description */}
        <p className="text-xs text-gray-400 mb-3 line-clamp-1 min-h-[1rem]">{item.description}</p>
        
        {/* Stock Controls */}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-50 gap-2">
          
          {/* Status Badge / Save Button */}
          <div className="flex items-center gap-1">
             {isDirty ? (
                <>
                    <button
                        onClick={cancelStockChange}
                        className="w-7 h-7 flex items-center justify-center rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors"
                        title="Undo changes"
                    >
                        <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                        onClick={saveStockChange}
                        className="h-7 px-2 flex items-center gap-1 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-sm animate-in fade-in zoom-in duration-200"
                        title="Save new stock count"
                    >
                        <span className="text-xs font-bold">{draftQuantity}</span>
                        <Check className="w-3.5 h-3.5" />
                    </button>
                </>
             ) : (
                <div className={`px-2 py-1 rounded-md border text-xs font-bold transition-colors whitespace-nowrap ${stockColor}`}>
                    {draftQuantity} left
                </div>
             )}
          </div>
          
          {/* +/- Controls */}
          <div className="flex items-center gap-1">
            <button 
                onClick={(e) => { e.stopPropagation(); handleStockChange(-1); }}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 active:bg-gray-300 transition-colors touch-manipulation"
            >
                <Minus className="w-4 h-4" />
            </button>
            <button 
                onClick={(e) => { e.stopPropagation(); handleStockChange(1); }}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-indigo-50 text-indigo-600 hover:bg-indigo-100 active:bg-indigo-200 transition-colors touch-manipulation"
            >
                <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemCard;