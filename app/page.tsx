'use client';

import { useMovingContext } from './context/MovingContext';
import { motion } from 'motion/react';
import { Plus, Box, Truck, FileText, ArrowRight, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export default function Home() {
  const { rooms, hasSeenOnboarding, completeOnboarding, addRoom, deleteRoom } = useMovingContext();
  const [newRoomName, setNewRoomName] = useState('');
  const [isAddingRoom, setIsAddingRoom] = useState(false);

  if (!hasSeenOnboarding) {
    return <Onboarding onComplete={completeOnboarding} />;
  }

  const totalItems = rooms.reduce((acc, room) => acc + room.items.reduce((sum, item) => sum + item.quantity, 0), 0);
  const totalVolume = rooms.reduce((acc, room) => acc + room.items.reduce((sum, item) => sum + (item.volumeCubicFt * item.quantity), 0), 0);

  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (newRoomName.trim()) {
      addRoom(newRoomName.trim());
      setNewRoomName('');
      setIsAddingRoom(false);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-5xl mx-auto">
      <header className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900">MoveMate</h1>
          <p className="text-stone-500">Your AI-powered moving assistant</p>
        </div>
        {rooms.length > 0 && (
          <Link href="/summary" className="bg-stone-900 text-white px-4 py-2 rounded-xl font-medium hover:bg-stone-800 transition-colors flex items-center gap-2">
            <FileText size={18} />
            <span className="hidden sm:inline">Final Estimate</span>
          </Link>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
          <div className="flex items-center gap-3 text-stone-500 mb-2">
            <Box size={20} />
            <h3 className="font-medium">Total Items</h3>
          </div>
          <p className="text-4xl font-light">{totalItems}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
          <div className="flex items-center gap-3 text-stone-500 mb-2">
            <Truck size={20} />
            <h3 className="font-medium">Est. Volume</h3>
          </div>
          <p className="text-4xl font-light">{totalVolume.toFixed(1)} <span className="text-lg text-stone-400">cu ft</span></p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-200">
          <div className="flex items-center gap-3 text-stone-500 mb-2">
            <FileText size={20} />
            <h3 className="font-medium">Rooms</h3>
          </div>
          <p className="text-4xl font-light">{rooms.length}</p>
        </div>
      </div>

      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-stone-800">Your Rooms</h2>
        {!isAddingRoom && (
          <button 
            onClick={() => setIsAddingRoom(true)}
            className="flex items-center gap-2 text-stone-600 hover:text-stone-900 font-medium"
          >
            <Plus size={20} />
            Add Room
          </button>
        )}
      </div>

      {isAddingRoom && (
        <motion.form 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleAddRoom} 
          className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200 mb-6 flex gap-3"
        >
          <input
            type="text"
            value={newRoomName}
            onChange={(e) => setNewRoomName(e.target.value)}
            placeholder="e.g., Master Bedroom, Kitchen"
            className="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-stone-900"
            autoFocus
          />
          <button type="submit" className="bg-stone-900 text-white px-6 py-2 rounded-xl font-medium hover:bg-stone-800 transition-colors">
            Add
          </button>
          <button type="button" onClick={() => setIsAddingRoom(false)} className="px-4 py-2 text-stone-500 hover:text-stone-900">
            Cancel
          </button>
        </motion.form>
      )}

      {rooms.length === 0 && !isAddingRoom ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-stone-200 border-dashed">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Box className="text-stone-400" size={32} />
          </div>
          <h3 className="text-xl font-medium text-stone-800 mb-2">No rooms yet</h3>
          <p className="text-stone-500 mb-6 max-w-md mx-auto">Start by adding a room. Then upload a picture of it, and our AI will automatically identify and measure your items.</p>
          <button 
            onClick={() => setIsAddingRoom(true)}
            className="bg-stone-900 text-white px-6 py-3 rounded-xl font-medium hover:bg-stone-800 transition-colors inline-flex items-center gap-2"
          >
            <Plus size={20} />
            Add Your First Room
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rooms.map((room) => (
            <motion.div 
              key={room.id}
              layoutId={`room-${room.id}`}
              className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden flex flex-col"
            >
              <div className="p-5 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-semibold text-stone-800">{room.name}</h3>
                  <button onClick={() => deleteRoom(room.id)} className="text-stone-400 hover:text-red-500 transition-colors p-1">
                    <Trash2 size={18} />
                  </button>
                </div>
                <div className="space-y-2 text-stone-600">
                  <p className="flex justify-between">
                    <span>Items:</span>
                    <span className="font-medium text-stone-900">{room.items.reduce((sum, item) => sum + item.quantity, 0)}</span>
                  </p>
                  <p className="flex justify-between">
                    <span>Volume:</span>
                    <span className="font-medium text-stone-900">{room.items.reduce((sum, item) => sum + (item.volumeCubicFt * item.quantity), 0).toFixed(1)} cu ft</span>
                  </p>
                </div>
              </div>
              <div className="bg-stone-50 p-4 border-t border-stone-100">
                <Link href={`/room/${room.id}`} className="w-full flex justify-center items-center gap-2 bg-white border border-stone-200 text-stone-900 px-4 py-2 rounded-xl font-medium hover:bg-stone-50 transition-colors">
                  View & Edit Items
                  <ArrowRight size={16} />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);

  const steps = [
    {
      title: "Welcome to MoveMate",
      description: "Moving is stressful. Estimating how much stuff you have is even harder. Let AI do the heavy lifting.",
      icon: <Box size={48} className="text-stone-800" />
    },
    {
      title: "Snap a Picture",
      description: "Just take a photo of any room. Our AI will identify your furniture and boxes, estimating their size and volume automatically.",
      icon: <Box size={48} className="text-stone-800" /> // Replace with Camera icon later
    },
    {
      title: "Get Accurate Estimates",
      description: "We'll compile everything into a professional inventory list and volume estimate, ready to send to moving companies for accurate quotes.",
      icon: <FileText size={48} className="text-stone-800" />
    }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-stone-100">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white max-w-md w-full rounded-3xl shadow-xl overflow-hidden"
      >
        <div className="p-8 text-center">
          <div className="w-24 h-24 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-6">
            {steps[step].icon}
          </div>
          <h2 className="text-2xl font-bold text-stone-900 mb-4">{steps[step].title}</h2>
          <p className="text-stone-600 mb-8 leading-relaxed">{steps[step].description}</p>
          
          <div className="flex justify-center gap-2 mb-8">
            {steps.map((_, i) => (
              <div key={i} className={`h-2 rounded-full transition-all ${i === step ? 'w-8 bg-stone-900' : 'w-2 bg-stone-200'}`} />
            ))}
          </div>

          <button 
            onClick={() => {
              if (step < steps.length - 1) {
                setStep(step + 1);
              } else {
                onComplete();
              }
            }}
            className="w-full bg-stone-900 text-white py-4 rounded-xl font-medium text-lg hover:bg-stone-800 transition-colors"
          >
            {step < steps.length - 1 ? 'Continue' : 'Get Started'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
