import React from 'react';
import { Sparkles } from 'lucide-react';
import StardustBalance from '../ui/StardustBalance';
import LanguageDropdown from '../ui/LanguageDropdown';

export default function TopHeader() {
  return (
    <div className="fixed top-0 inset-x-0 h-16 z-50 bg-[#1a1a24]/80 backdrop-blur-md border-b border-white/5 grid grid-cols-3 items-center px-4 max-w-md mx-auto" style={{ direction: 'ltr' }}>
      <div className="flex items-center justify-start">
        <LanguageDropdown />
      </div>

      <div className="flex items-center justify-center gap-2 relative z-10 pointer-events-none">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-mystic-purple to-cosmic-gold flex items-center justify-center shrink-0 shadow-lg shadow-mystic-purple/20">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 tracking-wider">
          ASTRAL
        </span>
      </div>
      
      <div className="flex items-center justify-end">
        <StardustBalance />
      </div>
    </div>
  );
}
