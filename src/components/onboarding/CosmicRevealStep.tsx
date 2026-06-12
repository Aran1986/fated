import React from 'react';
import { motion } from 'motion/react';
import { Compass, Sparkles, Star } from 'lucide-react';
import Button from '../ui/Button';
import { useLanguage } from '../../contexts/LanguageContext';

export interface CosmicRevealStepProps {
  key?: React.Key;
  signs: {
    sun: string;
    moon: string;
    rising: string;
  };
  onContinue: () => void;
}

export default function CosmicRevealStep({ signs, onContinue }: CosmicRevealStepProps) {
  const { t } = useLanguage();
  return (
    <motion.div 
      key="reveal-step"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-6 text-center"
    >
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden shadow-2xl shadow-mystic-purple/10">
        <div className="absolute inset-0 bg-gradient-to-br from-mystic-purple/20 to-cosmic-gold/5 opacity-50 blur-xl pointer-events-none" />
        
        <h2 className="text-xl font-bold mb-6 font-display text-transparent bg-clip-text bg-gradient-to-r from-cosmic-gold to-white">
          {t('onboarding.corePlacements', 'Your Core Placements')}
        </h2>
        
        <div className="space-y-4 relative z-10">
          <div className="flex items-center justify-between bg-black/40 p-3 rounded-xl border border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center">
                <Star className="text-orange-400 w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-xs text-gray-400">{t('onboarding.sunSign', 'Sun Sign')}</p>
                <p className="font-bold capitalize">{signs.sun}</p>
              </div>
            </div>
            <span className="text-orange-400 text-xl">☉</span>
          </div>
          
          <div className="flex items-center justify-between bg-black/40 p-3 rounded-xl border border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                <Compass className="text-blue-400 w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-xs text-gray-400">{t('onboarding.moonSign', 'Moon Sign')}</p>
                <p className="font-bold capitalize">{signs.moon}</p>
              </div>
            </div>
            <span className="text-blue-400 text-xl">☽</span>
          </div>

          <div className="flex items-center justify-between bg-black/40 p-3 rounded-xl border border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-mystic-purple/20 flex items-center justify-center">
                <Sparkles className="text-mystic-purple w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-xs text-gray-400">{t('onboarding.ascendant', 'Ascendant')}</p>
                <p className="font-bold capitalize">{signs.rising}</p>
              </div>
            </div>
            <span className="text-mystic-purple text-xl">{t('onboarding.ascendantShort', 'Asc')}</span>
          </div>
        </div>
      </div>
      
      <Button 
        onClick={onContinue} 
        variant="primary" 
        fullWidth
        className="mt-6 shadow-lg shadow-mystic-purple/20"
      >
        {t('onboarding.enterCosmos', 'Enter The Cosmos')}
      </Button>
    </motion.div>
  );
}
