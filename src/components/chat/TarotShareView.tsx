import { useLanguage } from '../../contexts/LanguageContext';
import React from 'react';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';

export interface TarotShareViewProps {
  cardName: string;
  cardImageUrl?: string;
  meaning: string;
}

export default function TarotShareView({ cardName, cardImageUrl, meaning }: TarotShareViewProps) {
  const { t } = useLanguage();

  return (
    <div className="bg-[#1a1a24]/80 border border-cosmic-gold/30 rounded-xl p-3 max-w-[240px] flex flex-col gap-2 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-16 h-16 bg-cosmic-gold/10 rounded-full blur-xl pointer-events-none" />
      
      <div className="flex items-center gap-2 mb-1">
        <Sparkles className="w-4 h-4 text-cosmic-gold" />
        <span className="text-xs font-bold text-cosmic-gold uppercase tracking-wider font-display">{t("chat.tarotDrawn", "Tarot Drawn")}</span>
      </div>
      
      {cardImageUrl ? (
        <img src={cardImageUrl} alt={cardName} className="w-full h-32 object-cover rounded-lg border border-white/10" />
      ) : (
        <div className="w-full h-32 bg-gradient-to-br from-mystic-purple/20 to-cosmic-gold/20 rounded-lg border border-white/10 flex items-center justify-center">
           <span className="text-4xl">🔮</span>
        </div>
      )}
      
      <div>
        <h4 className="font-bold text-white text-sm">{cardName}</h4>
        <p className="text-xs text-gray-300 mt-1 line-clamp-3 leading-relaxed opacity-80">{meaning}</p>
      </div>
    </div>
  );
}
