import React, { useState, useEffect, useRef } from 'react';
import { InventoryItem, AppSettings } from '../types';
import { X, Camera, Loader2, AlertCircle, Trash2, AlertTriangle } from 'lucide-react';
import { processImage, generateId } from '../utils';

interface AddEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: InventoryItem) => Promise<void>;
  onDelete: (item: InventoryItem) => Promise<void>;
  editingItem?: InventoryItem;
  settings: AppSettings;
}

const AddEditModal: React.FC<AddEditModalProps> = ({ isOpen, onClose, onSave, onDelete, editingItem, settings }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [image, setImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingItem) {
      setName(editingItem.name);
      setDescription(editingItem.description);
      setCategory(editingItem.category || '');
      setQuantity(editingItem.quantity);
      setImage(editingItem.image);
    } else {
      resetForm();
    }
    setError(null);
    setConfirmDelete(false);
  }, [editingItem, isOpen]);

  const resetForm = () => {
    setName('');
    setDescription('');
    setCategory('');
    setQuantity(1);
    setImage(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const processedImage = await processImage(file);
        setImage(processedImage);
      } catch (err) {
        setError("Failed to process image.");
        console.error(err);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      setError("Please provide an item name.");
      return;
    }
    
    // Default placeholder image if none provided
    const finalImage = image || "https://placehold.co/400x400?text=No+Image";

    setIsSaving(true);
    try {
        const newItem: InventoryItem = {
        id: editingItem ? editingItem.id : generateId(),
        name,
        description,
        category,
        quantity,
        image: finalImage,
        updatedAt: Date.now()
        };

        await onSave(newItem);
        onClose();
    } catch (err) {
        setError("Failed to save item. Check connection.");
    } finally {
        setIsSaving(false);
    }
  };

  const handleDeleteClick = async () => {
    if (!editingItem) return;
    
    // First click: ask for confirmation
    if (!confirmDelete) {
        setConfirmDelete(true);
        // Auto-reset confirmation after 3 seconds if not clicked
        setTimeout(() => setConfirmDelete(false), 3000);
        return;
    }

    // Second click: actually delete
    setIsDeleting(true);
    try {
        await onDelete(editingItem);
        onClose();
    } catch (err) {
        setError("Failed to delete item.");
    } finally {
        setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800">
            {editingItem ? 'Edit Item' : 'Add New Item'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-6">
            {/* Image Section */}
            <div className="flex flex-col items-center justify-center">
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative w-full h-56 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden group
                    ${image ? 'border-transparent' : 'border-gray-300 hover:border-indigo-400 bg-gray-50 hover:bg-indigo-50'}`}
                >
                    {image ? (
                        <>
                            <img src={image} alt="Preview" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                <span className="text-white font-medium flex items-center gap-2">
                                    <Camera className="w-5 h-5" /> Change Photo
                                </span>
                            </div>
                        </>
                    ) : (
                        <div className="text-center p-4">
                            <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-2">
                                <Camera className="w-6 h-6" />
                            </div>
                            <p className="text-sm font-semibold text-gray-700">Take photo or upload</p>
                            <p className="text-xs text-gray-500 mt-1">Tap here to open camera</p>
                        </div>
                    )}
                </div>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    capture="environment"
                    onChange={handleFileChange} 
                />
            </div>

            {error && (
                <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    {error}
                </div>
            )}

            <form id="item-form" onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
                    <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Red Terracotta Clay"
                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                         <input
                            type="text"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            placeholder="e.g. Clay"
                            className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                         />
                    </div>
                    <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                         <div className="flex items-center">
                            <button 
                                type="button"
                                onClick={() => setQuantity(Math.max(0, quantity - 1))}
                                className="w-10 h-11 bg-gray-100 rounded-l-lg hover:bg-gray-200 flex items-center justify-center border-y border-l border-gray-200 touch-manipulation"
                            >
                                -
                            </button>
                            <input
                                type="number"
                                required
                                min="0"
                                value={quantity}
                                onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                                className="w-full h-11 text-center border-y border-gray-200 focus:ring-0 outline-none"
                            />
                            <button 
                                type="button"
                                onClick={() => setQuantity(quantity + 1)}
                                className="w-10 h-11 bg-gray-100 rounded-r-lg hover:bg-gray-200 flex items-center justify-center border-y border-r border-gray-200 touch-manipulation"
                            >
                                +
                            </button>
                         </div>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes / Description</label>
                    <textarea
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Cone 6, Smooth texture, Purchased at..."
                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                    />
                </div>
            </form>
        </div>

        <div className="p-4 border-t border-gray-100 bg-gray-50 flex gap-3">
            {editingItem && (
                 <button 
                    type="button"
                    onClick={handleDeleteClick}
                    disabled={isDeleting}
                    className={`p-3 rounded-xl transition-all flex items-center justify-center ${confirmDelete 
                        ? 'bg-red-600 text-white shadow-lg flex-1' 
                        : 'bg-red-50 text-red-600 hover:bg-red-100'}`}
                    title="Delete Item"
                >
                    {isDeleting ? <Loader2 className="w-5 h-5 animate-spin" /> : 
                     confirmDelete ? <span className="font-semibold flex items-center gap-2"><AlertTriangle className="w-4 h-4"/> Confirm Delete?</span> : <Trash2 className="w-5 h-5" />
                    }
                </button>
            )}
            <button 
                type="button" 
                onClick={onClose}
                className="flex-1 py-3 px-4 bg-white border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors"
            >
                Cancel
            </button>
            <button 
                type="submit" 
                form="item-form"
                disabled={isSaving}
                className="flex-[2] py-3 px-4 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-md flex items-center justify-center gap-2"
            >
                {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingItem ? 'Update Item' : 'Add to Stock'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default AddEditModal;