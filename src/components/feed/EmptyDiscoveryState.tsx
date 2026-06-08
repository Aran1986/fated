import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { motion } from 'motion/react';
import { Search } from 'lucide-react';
import Button from '../ui/Button';

export interface EmptyDiscoveryStateProps {
  onRefresh?: () => void;
  onModifyFilters?: () => void;
}

export default function EmptyDiscoveryState({ onRefresh, onModifyFilters }: EmptyDiscoveryStateProps) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 h-full min-h-[400px]">
      <motion.div 
        animate={{ 
          scale: [1, 1.05, 1],
          opacity: [0.8, 1, 0.8]
        }}
        transition={{ 
          duration: 3, 
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="w-24 h-24 rounded-full bg-gradient-to-tr from-mystic-purple/20 to-cosmic-gold/20 flex items-center justify-center mb-6 cosmic-border"
      >
        <Search className="w-10 h-10 text-mystic-purple opacity-70" />
      </motion.div>
      <h3 className="text-xl font-display font-bold text-white mb-2">{t("feed.noStars", "No New Stars Found")}</h3>
      <p className="text-gray-400 text-sm max-w-xs mx-auto mb-8">
        You've explored all the cosmic alignments in your current orbit.
      </p>
      
      <div className="flex flex-col gap-3 w-full max-w-[200px]">
        {onModifyFilters && (
          <Button variant="primary" fullWidth onClick={onModifyFilters}>
            Expand Universe
          </Button>
        )}
        {onRefresh && (
          <Button variant="ghost" fullWidth onClick={onRefresh}>
            Refresh Orbit
          </Button>
        )}
      </div>
    </div>
  );
}
