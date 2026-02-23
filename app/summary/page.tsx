'use client';

import { useMovingContext } from '@/app/context/MovingContext';
import { ArrowLeft, Printer, Send, Box, Truck, FileText, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'motion/react';

export default function SummaryPage() {
  const { rooms, userDetails, updateUserDetails } = useMovingContext();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const totalItems = rooms.reduce((acc, room) => acc + room.items.reduce((sum, item) => sum + item.quantity, 0), 0);
  const totalVolume = rooms.reduce((acc, room) => acc + room.items.reduce((sum, item) => sum + (item.volumeCubicFt * item.quantity), 0), 0);
  
  const fragileItems = rooms.reduce((acc, room) => acc + room.items.filter(i => i.fragile).reduce((sum, item) => sum + item.quantity, 0), 0);
  const disassemblyItems = rooms.reduce((acc, room) => acc + room.items.filter(i => i.needsDisassembly).reduce((sum, item) => sum + item.quantity, 0), 0);

  // Rough estimates for packaging
  const estSmallBoxes = Math.ceil(totalVolume * 0.4 / 1.5); // Assuming 40% of volume goes into 1.5 cu ft boxes
  const estMediumBoxes = Math.ceil(totalVolume * 0.4 / 3.0); // 40% into 3.0 cu ft boxes
  const estLargeBoxes = Math.ceil(totalVolume * 0.2 / 4.5); // 20% into 4.5 cu ft boxes
  const estTapeRolls = Math.ceil((estSmallBoxes + estMediumBoxes + estLargeBoxes) / 10);
  const estBubbleWrapRolls = Math.ceil(fragileItems / 5);

  const handlePrint = () => {
    window.print();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Here you would typically send the data to a backend or email service
    setIsSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    updateUserDetails({ [e.target.name]: e.target.value });
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-stone-50">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white max-w-md w-full rounded-3xl shadow-xl overflow-hidden p-8 text-center"
        >
          <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="text-2xl font-bold text-stone-900 mb-4">Request Sent!</h2>
          <p className="text-stone-600 mb-8 leading-relaxed">
            Your moving estimate request has been prepared. We&apos;ve sent a copy to your email, and moving companies will contact you shortly.
          </p>
          <Link href="/" className="w-full inline-block bg-stone-900 text-white py-4 rounded-xl font-medium text-lg hover:bg-stone-800 transition-colors">
            Return to Dashboard
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-5xl mx-auto print:p-0 print:max-w-none print:bg-white">
      <header className="flex items-center justify-between mb-8 print:hidden">
        <div className="flex items-center gap-4">
          <Link href="/" className="p-2 bg-white rounded-full shadow-sm border border-stone-200 text-stone-500 hover:text-stone-900 transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-stone-900">Final Estimate</h1>
        </div>
        <button 
          onClick={handlePrint}
          className="bg-stone-100 text-stone-700 px-4 py-2 rounded-xl font-medium hover:bg-stone-200 transition-colors flex items-center gap-2"
        >
          <Printer size={18} />
          <span className="hidden sm:inline">Print / Save PDF</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Summary & List */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Key Metrics */}
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-stone-200 print:shadow-none print:border-none print:p-0">
            <h2 className="text-xl font-semibold text-stone-900 mb-6 flex items-center gap-2">
              <Truck className="text-stone-400" /> Move Summary
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-stone-50 p-4 rounded-2xl print:bg-transparent print:p-0">
                <p className="text-stone-500 text-sm mb-1">Total Volume</p>
                <p className="text-2xl font-semibold text-stone-900">{totalVolume.toFixed(1)} <span className="text-sm font-normal text-stone-500">cu ft</span></p>
              </div>
              <div className="bg-stone-50 p-4 rounded-2xl print:bg-transparent print:p-0">
                <p className="text-stone-500 text-sm mb-1">Total Items</p>
                <p className="text-2xl font-semibold text-stone-900">{totalItems}</p>
              </div>
              <div className="bg-stone-50 p-4 rounded-2xl print:bg-transparent print:p-0">
                <p className="text-stone-500 text-sm mb-1">Fragile</p>
                <p className="text-2xl font-semibold text-stone-900">{fragileItems}</p>
              </div>
              <div className="bg-stone-50 p-4 rounded-2xl print:bg-transparent print:p-0">
                <p className="text-stone-500 text-sm mb-1">Disassembly</p>
                <p className="text-2xl font-semibold text-stone-900">{disassemblyItems}</p>
              </div>
            </div>
          </section>

          {/* Packaging Estimates */}
          <section className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100 print:bg-transparent print:border-none print:p-0 print:mt-8">
            <h2 className="text-xl font-semibold text-indigo-900 mb-4 flex items-center gap-2 print:text-stone-900">
              <Box className="text-indigo-400 print:text-stone-400" /> Estimated Supplies Needed
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-indigo-800 print:text-stone-800">
              <div className="bg-white/60 p-3 rounded-xl print:bg-transparent print:p-0">
                <span className="block text-2xl font-bold">{estSmallBoxes}</span>
                <span className="text-sm opacity-80">Small Boxes</span>
              </div>
              <div className="bg-white/60 p-3 rounded-xl print:bg-transparent print:p-0">
                <span className="block text-2xl font-bold">{estMediumBoxes}</span>
                <span className="text-sm opacity-80">Medium Boxes</span>
              </div>
              <div className="bg-white/60 p-3 rounded-xl print:bg-transparent print:p-0">
                <span className="block text-2xl font-bold">{estLargeBoxes}</span>
                <span className="text-sm opacity-80">Large Boxes</span>
              </div>
              <div className="bg-white/60 p-3 rounded-xl print:bg-transparent print:p-0">
                <span className="block text-2xl font-bold">{estTapeRolls}</span>
                <span className="text-sm opacity-80">Rolls of Tape</span>
              </div>
              <div className="bg-white/60 p-3 rounded-xl print:bg-transparent print:p-0">
                <span className="block text-2xl font-bold">{estBubbleWrapRolls}</span>
                <span className="text-sm opacity-80">Rolls Bubble Wrap</span>
              </div>
            </div>
          </section>

          {/* Detailed Inventory */}
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-stone-200 print:shadow-none print:border-none print:p-0 print:mt-8">
            <h2 className="text-xl font-semibold text-stone-900 mb-6 flex items-center gap-2">
              <FileText className="text-stone-400" /> Detailed Inventory
            </h2>
            
            <div className="space-y-6">
              {rooms.map(room => (
                <div key={room.id} className="border-b border-stone-100 pb-4 last:border-0 last:pb-0 print:break-inside-avoid">
                  <h3 className="font-medium text-lg text-stone-800 mb-3">{room.name}</h3>
                  {room.items.length === 0 ? (
                    <p className="text-stone-400 text-sm italic">No items</p>
                  ) : (
                    <table className="w-full text-sm text-left">
                      <thead className="text-stone-500 border-b border-stone-100">
                        <tr>
                          <th className="pb-2 font-medium">Item</th>
                          <th className="pb-2 font-medium w-16 text-center">Qty</th>
                          <th className="pb-2 font-medium w-24 text-right">Vol (cu ft)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-50">
                        {room.items.map(item => (
                          <tr key={item.id}>
                            <td className="py-2 text-stone-800">
                              {item.name}
                              <div className="flex gap-2 mt-0.5">
                                {item.fragile && <span className="text-[10px] uppercase tracking-wider text-red-500">Fragile</span>}
                                {item.needsDisassembly && <span className="text-[10px] uppercase tracking-wider text-amber-500">Disassembly</span>}
                              </div>
                            </td>
                            <td className="py-2 text-center text-stone-600">{item.quantity}</td>
                            <td className="py-2 text-right text-stone-600">{(item.volumeCubicFt * item.quantity).toFixed(1)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Form */}
        <div className="lg:col-span-5 print:hidden">
          <div className="bg-white p-6 rounded-3xl shadow-md border border-stone-200 sticky top-8">
            <h2 className="text-xl font-semibold text-stone-900 mb-2">Request Quotes</h2>
            <p className="text-stone-500 text-sm mb-6">Fill out your details to send this inventory to moving companies for accurate estimates.</p>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-1">Full Name</label>
                  <input required type="text" name="name" value={userDetails.name} onChange={handleChange} className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-stone-900 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-1">Phone</label>
                  <input required type="tel" name="phone" value={userDetails.phone} onChange={handleChange} className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-stone-900 focus:outline-none" />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-1">Email</label>
                <input required type="email" name="email" value={userDetails.email} onChange={handleChange} className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-stone-900 focus:outline-none" />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-1">Moving From (Full Address)</label>
                <textarea required name="fromAddress" value={userDetails.fromAddress} onChange={handleChange} rows={2} className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-stone-900 focus:outline-none resize-none"></textarea>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-1">Moving To (Full Address)</label>
                <textarea required name="toAddress" value={userDetails.toAddress} onChange={handleChange} rows={2} className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-stone-900 focus:outline-none resize-none"></textarea>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-1">Estimated Date of Move</label>
                <input required type="date" name="dateOfMove" value={userDetails.dateOfMove} onChange={handleChange} className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-stone-900 focus:outline-none" />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-1">Other Services Needed</label>
                <input type="text" name="otherNeeds" value={userDetails.otherNeeds} onChange={handleChange} placeholder="e.g., Packing, Storage, Piano moving" className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-stone-900 focus:outline-none" />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-500 uppercase tracking-wider mb-1">Additional Comments</label>
                <textarea name="comments" value={userDetails.comments} onChange={handleChange} rows={2} className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-stone-900 focus:outline-none resize-none"></textarea>
              </div>

              <button type="submit" className="w-full bg-stone-900 text-white py-3.5 rounded-xl font-medium text-lg hover:bg-stone-800 transition-colors flex items-center justify-center gap-2 mt-4">
                <Send size={20} />
                Send Request
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
