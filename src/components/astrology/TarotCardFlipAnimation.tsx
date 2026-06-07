import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export interface TarotCardFlipAnimationProps {
  key?: React.Key;
  card: any;
  isVisible: boolean;
  onReveal: () => void;
}

export default function TarotCardFlipAnimation({ card, isVisible, onReveal }: TarotCardFlipAnimationProps) {
  const { t } = useLanguage();

  return (
    <div style={{ perspective: 1000 }} className="cursor-pointer" onClick={onReveal}>
        <div className="text-center mb-2">
            <span className="text-xs font-bold uppercase tracking-widest text-mystic-purple">{t(`tarot.${card.position.toLowerCase()}`, card.position)}</span>
        </div>
        <motion.div 
            animate={{ rotateY: isVisible ? 180 : 0 }} 
            transition={{ duration: 0.8, type: "spring", stiffness: 50 }} 
            className="relative w-full h-[220px] preserve-3d"
        >
            {/* Back of Card */}
            <div className="absolute inset-0 w-full h-full backface-hidden bg-gradient-to-br from-mystic-purple/50 to-astral-dark border border-white/20 rounded-2xl flex flex-col items-center justify-center shadow-xl">
                <Sparkles className="text-white/30 w-8 h-8 mb-2" />
                <span className="text-xs uppercase font-medium tracking-widest text-gray-400">{t('tarot.reveal', 'Reveal')}</span>
            </div>
            
            {/* Front of Card */}
            <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 bg-[#1a1a24] border border-cosmic-gold/50 rounded-2xl flex overflow-hidden shadow-[0_0_20px_rgba(255,215,0,0.15)] relative z-20">
                <div className="w-[40%] shrink-0 bg-black/50 border-r border-cosmic-gold/20 overflow-hidden">
                  <img src={card.image} alt={card.name} className="w-full h-full object-cover opacity-80" />
                </div>
                <div className="w-[60%] p-4 flex flex-col justify-center overflow-y-auto no-scrollbar">
                  <h3 className="font-display font-bold text-cosmic-gold text-lg leading-tight mb-2">{t(`tarot.card.${card.name.toLowerCase().replace(/\\s+/g, '')}`, card.name)}</h3>
                  <p className="text-xs text-gray-300 leading-relaxed font-serif">{t(`tarot.meaning.${card.name.toLowerCase().replace(/\\s+/g, '')}`, card.meaning)}</p>
                </div>
            </div>
        </motion.div>
    </div>
  );
}
