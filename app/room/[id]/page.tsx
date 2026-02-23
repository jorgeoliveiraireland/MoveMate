'use client';

import { useMovingContext, Item, ItemSize } from '@/app/context/MovingContext';
import { useParams, useRouter } from 'next/navigation';
import { useState, useRef } from 'react';
import { analyzeRoomImage } from '@/lib/gemini';
import { ArrowLeft, Camera, Upload, Trash2, Edit2, Plus, Loader2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'motion/react';

export default function RoomPage() {
  const params = useParams();
  const roomId = params.id as string;
  const router = useRouter();
  const { rooms, addItemToRoom, updateItemInRoom, deleteItemFromRoom, updateRoomName } = useMovingContext();
  
  const room = rooms.find((r) => r.id === roomId);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [isAddingManual, setIsAddingManual] = useState(false);

  if (!room) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-stone-900 mb-4">Room not found</h2>
          <Link href="/" className="text-stone-500 hover:text-stone-900 flex items-center justify-center gap-2">
            <ArrowLeft size={20} /> Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64Data = reader.result?.toString().split(',')[1];
        const mimeType = file.type;

        if (!base64Data) throw new Error('Failed to read file');

        const items = await analyzeRoomImage(base64Data, mimeType);
        
        // Add items to room
        items.forEach((item: any) => {
          addItemToRoom(roomId, {
            name: item.name,
            quantity: item.quantity || 1,
            size: item.size || 'Medium',
            volumeCubicFt: item.volumeCubicFt || 10,
            fragile: item.fragile || false,
            needsDisassembly: item.needsDisassembly || false,
          });
        });
      };
    } catch (err: any) {
      setError(err.message || 'Failed to analyze image. Please try again.');
    } finally {
      setIsAnalyzing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const itemData = {
      name: formData.get('name') as string,
      quantity: parseInt(formData.get('quantity') as string, 10),
      size: formData.get('size') as ItemSize,
      volumeCubicFt: parseFloat(formData.get('volumeCubicFt') as string),
      fragile: formData.get('fragile') === 'on',
      needsDisassembly: formData.get('needsDisassembly') === 'on',
    };

    if (editingItem) {
      updateItemInRoom(roomId, editingItem.id, itemData);
      setEditingItem(null);
    } else if (isAddingManual) {
      addItemToRoom(roomId, itemData);
      setIsAddingManual(false);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-5xl mx-auto">
      <header className="flex items-center gap-4 mb-8">
        <Link href="/" className="p-2 bg-white rounded-full shadow-sm border border-stone-200 text-stone-500 hover:text-stone-900 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <input 
            type="text" 
            value={room.name}
            onChange={(e) => updateRoomName(roomId, e.target.value)}
            className="text-3xl font-bold tracking-tight text-stone-900 bg-transparent border-none focus:outline-none focus:ring-0 p-0 w-full"
          />
          <p className="text-stone-500">{room.items.length} items identified</p>
        </div>
      </header>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6 flex items-start gap-3">
          <AlertCircle className="shrink-0 mt-0.5" size={20} />
          <p>{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-200 text-center">
            <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Camera size={28} />
            </div>
            <h3 className="text-xl font-semibold text-stone-900 mb-2">Scan Room</h3>
            <p className="text-stone-500 mb-6 text-sm">Upload a photo of this room and our AI will automatically identify furniture and boxes.</p>
            
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleFileUpload}
            />
            
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isAnalyzing}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Analyzing...
                </>
              ) : (
                <>
                  <Upload size={20} />
                  Upload Photo
                </>
              )}
            </button>
          </div>

          <div className="bg-stone-100 p-6 rounded-3xl border border-stone-200">
            <h4 className="font-semibold text-stone-900 mb-4">Room Summary</h4>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-stone-200 pb-2">
                <span className="text-stone-500">Total Items</span>
                <span className="font-medium text-stone-900">{room.items.reduce((sum, item) => sum + item.quantity, 0)}</span>
              </div>
              <div className="flex justify-between border-b border-stone-200 pb-2">
                <span className="text-stone-500">Est. Volume</span>
                <span className="font-medium text-stone-900">{room.items.reduce((sum, item) => sum + (item.volumeCubicFt * item.quantity), 0).toFixed(1)} cu ft</span>
              </div>
              <div className="flex justify-between border-b border-stone-200 pb-2">
                <span className="text-stone-500">Fragile Items</span>
                <span className="font-medium text-stone-900">{room.items.filter(i => i.fragile).reduce((sum, item) => sum + item.quantity, 0)}</span>
              </div>
              <div className="flex justify-between pb-2">
                <span className="text-stone-500">Needs Disassembly</span>
                <span className="font-medium text-stone-900">{room.items.filter(i => i.needsDisassembly).reduce((sum, item) => sum + item.quantity, 0)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-stone-900">Inventory</h3>
            <button 
              onClick={() => setIsAddingManual(true)}
              className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 text-sm bg-indigo-50 px-3 py-1.5 rounded-lg"
            >
              <Plus size={16} /> Add Manually
            </button>
          </div>

          {(editingItem || isAddingManual) && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-6 rounded-2xl shadow-md border border-indigo-100 mb-6"
            >
              <h4 className="font-semibold text-stone-900 mb-4">{editingItem ? 'Edit Item' : 'Add New Item'}</h4>
              <form onSubmit={handleSaveItem} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Item Name</label>
                    <input 
                      name="name" 
                      defaultValue={editingItem?.name || ''} 
                      required 
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Quantity</label>
                    <input 
                      name="quantity" 
                      type="number" 
                      min="1" 
                      defaultValue={editingItem?.quantity || 1} 
                      required 
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Size</label>
                    <select 
                      name="size" 
                      defaultValue={editingItem?.size || 'Medium'} 
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="Small">Small (e.g., Books, Decor)</option>
                      <option value="Medium">Medium (e.g., Chair, Small Table)</option>
                      <option value="Large">Large (e.g., Dresser, Desk)</option>
                      <option value="Extra Large">Extra Large (e.g., Bed, Sofa)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-1">Volume (cu ft)</label>
                    <input 
                      name="volumeCubicFt" 
                      type="number" 
                      step="0.1" 
                      min="0.1" 
                      defaultValue={editingItem?.volumeCubicFt || 5} 
                      required 
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
                
                <div className="flex gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      name="fragile" 
                      defaultChecked={editingItem?.fragile || false} 
                      className="w-4 h-4 text-indigo-600 rounded border-stone-300 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-stone-700">Fragile</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox" 
                      name="needsDisassembly" 
                      defaultChecked={editingItem?.needsDisassembly || false} 
                      className="w-4 h-4 text-indigo-600 rounded border-stone-300 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-stone-700">Needs Disassembly</span>
                  </label>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
                  <button 
                    type="button" 
                    onClick={() => { setEditingItem(null); setIsAddingManual(false); }}
                    className="px-4 py-2 text-stone-600 hover:text-stone-900 font-medium"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
                  >
                    Save Item
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {room.items.length === 0 && !isAddingManual ? (
            <div className="text-center py-12 bg-white rounded-3xl border border-stone-200 border-dashed">
              <p className="text-stone-500 mb-4">No items in this room yet.</p>
              <p className="text-sm text-stone-400">Upload a photo or add items manually to get started.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {room.items.map((item) => (
                <div key={item.id} className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200 flex items-center justify-between group">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-stone-900">{item.name}</h4>
                      <span className="text-xs font-medium bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full">Qty: {item.quantity}</span>
                      {item.fragile && <span className="text-xs font-medium bg-red-50 text-red-600 px-2 py-0.5 rounded-full">Fragile</span>}
                      {item.needsDisassembly && <span className="text-xs font-medium bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full">Disassembly</span>}
                    </div>
                    <div className="text-sm text-stone-500 flex gap-4">
                      <span>Size: {item.size}</span>
                      <span>Volume: {item.volumeCubicFt} cu ft</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => setEditingItem(item)}
                      className="p-2 text-stone-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => deleteItemFromRoom(roomId, item.id)}
                      className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
