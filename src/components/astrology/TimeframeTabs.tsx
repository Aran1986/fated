import React from 'react';
import { Sun, Moon, Star, Orbit } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export interface TimeframeTabsProps {
  sections: string[];
  activeSection: string;
  onSelect: (section: string) => void;
}

export default function TimeframeTabs({ sections, activeSection, onSelect }: TimeframeTabsProps) {
  const { t } = useLanguage();
  return (
    <div className="grid grid-cols-2 gap-2 mb-6">
       {sections.map(sec => (
          <button 
            key={sec} 
            onClick={() => onSelect(sec)}
            className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-colors ${activeSection === sec ? 'bg-mystic-purple/20 border-mystic-purple text-white shadow-[0_0_15px_rgba(157,78,221,0.2)]' : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10'}`}
          >
            {sec === 'daily' && <Sun className="w-5 h-5" />}
            {sec === 'weekly' && <Moon className="w-5 h-5" />}
            {sec === 'monthly' && <Star className="w-5 h-5" />}
            {sec === 'yearly' && <Orbit className="w-5 h-5" />}
            <span className="text-[10px] font-bold uppercase tracking-wider">{t(`calendar.${sec}`, sec)}</span>
          </button>
       ))}
    </div>
  );
}
