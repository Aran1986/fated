import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Plus, Flame, X } from 'lucide-react';

export default function TopHeader() {
  const [stardust, setStardust] = useState(10);
  const [isTopupModalOpen, setIsTopupModalOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('astralStardust');
    if (saved) {
      setStardust(parseInt(saved, 10));
    } else {
      localStorage.setItem('astralStardust', '10');
    }

    const unlisten = window.addEventListener('stardust-update', () => {
       const v = localStorage.getItem('astralStardust');
       if (v) setStardust(parseInt(v, 10));
    });
    
    return () => {
      // @ts-ignore
      window.removeEventListener('stardust-update', unlisten);
    };
  }, []);

  const addStardust = (amount: number) => {
    const newVal = stardust + amount;
    setStardust(newVal);
    localStorage.setItem('astralStardust', newVal.toString());
    setIsTopupModalOpen(false);
  };

  return (
    <>
      <div className="fixed top-0 inset-x-0 h-16 z-50 bg-[#1a1a24]/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-4 max-w-md mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-mystic-purple to-cosmic-gold flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 tracking-wider">
            ASTRAL
          </span>
        </div>
        
        <button 
          onClick={() => setIsTopupModalOpen(true)}
          className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 transition-colors border border-cosmic-gold/20 px-3 py-1.5 rounded-full"
        >
          <Flame className="w-4 h-4 text-cosmic-gold" />
          <span className="font-bold text-cosmic-gold text-sm">{stardust}</span>
          <div className="w-4 h-4 bg-cosmic-gold rounded-full flex items-center justify-center ml-1">
            <Plus className="w-3 h-3 text-astral-dark" />
          </div>
        </button>
      </div>

      {/* Topup Modal */}
      <AnimatePresence>
        {isTopupModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto" onClick={() => setIsTopupModalOpen(false)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-[#1a1a24] border border-cosmic-gold/30 shadow-[0_0_50px_rgba(255,215,0,0.1)] w-full max-w-sm rounded-3xl relative overflow-hidden my-auto" onClick={e => e.stopPropagation()}>
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-mystic-purple via-cosmic-gold to-mystic-purple"></div>
              <button onClick={() => setIsTopupModalOpen(false)} className="absolute top-4 right-4 p-2 bg-black/40 rounded-full hover:bg-white/10 z-10 transition-colors"><X className="w-4 h-4 text-gray-400" /></button>
              
              <div className="p-8 pb-4 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-cosmic-gold to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-cosmic-gold/20">
                  <Flame className="w-8 h-8 text-white fill-current" />
                </div>
                <h2 className="font-display font-bold text-2xl mb-2 text-transparent bg-clip-text bg-gradient-to-br from-cosmic-gold to-white">Get Stardust</h2>
                <p className="text-gray-300 text-sm mb-6 max-w-[280px] mx-auto">Use Stardust to unlock deep chart readings, Oracle chats, and send cosmic gifts.</p>
              </div>

              <div className="flex flex-col gap-3 px-6 pb-8">
                 <button onClick={() => addStardust(10)} className="bg-white/5 hover:bg-white/10 border border-white/10 p-4 rounded-2xl flex justify-between items-center transition-colors">
                    <div className="text-left">
                       <h3 className="font-bold text-lg flex items-center gap-2"><Flame className="w-4 h-4 text-cosmic-gold" /> 10 Stardust</h3>
                       <p className="text-xs text-gray-400">Perfect for a reading</p>
                    </div>
                    <span className="font-bold bg-white/10 px-3 py-1.5 rounded-xl">$1.99</span>
                 </button>
                 
                 <button onClick={() => addStardust(50)} className="bg-mystic-purple/10 hover:bg-mystic-purple/20 border border-mystic-purple/50 p-4 rounded-2xl flex justify-between items-center transition-colors relative">
                    <div className="absolute -top-3 right-4 bg-mystic-purple text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">Popular</div>
                    <div className="text-left">
                       <h3 className="font-bold text-lg text-mystic-purple flex items-center gap-2"><Flame className="w-4 h-4 text-cosmic-gold" /> 50 Stardust</h3>
                       <p className="text-xs text-mystic-purple/70">Unlock everything</p>
                    </div>
                    <span className="font-bold bg-mystic-purple px-3 py-1.5 rounded-xl text-white">$4.99</span>
                 </button>

                  <button onClick={() => addStardust(200)} className="bg-gradient-to-r from-cosmic-gold/10 to-transparent hover:from-cosmic-gold/20 border border-cosmic-gold/30 p-4 rounded-2xl flex justify-between items-center transition-colors">
                    <div className="text-left">
                       <h3 className="font-bold text-lg text-cosmic-gold flex items-center gap-2"><Flame className="w-4 h-4 text-cosmic-gold" /> 200 Stardust</h3>
                       <p className="text-xs text-cosmic-gold/70">Best value</p>
                    </div>
                    <span className="font-bold bg-gradient-to-r from-cosmic-gold to-orange-500 text-astral-dark px-3 py-1.5 rounded-xl">$14.99</span>
                 </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
