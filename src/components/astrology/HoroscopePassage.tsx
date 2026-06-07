import React from 'react';
import { motion } from 'motion/react';

export interface HoroscopePassageProps {
  title: string;
  content: string;
  activeSectionId: string;
}

export default function HoroscopePassage({ title, content, activeSectionId }: HoroscopePassageProps) {
  return (
    <motion.div 
      key={activeSectionId}
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-6 rounded-2xl relative overflow-hidden cosmic-border"
    >
      <h2 className="font-display font-bold text-xl mb-4 text-cosmic-gold">{title}</h2>
      <div className="space-y-4 text-sm text-gray-300 leading-relaxed font-serif">
        {content.split('\n\n').map((paragraph: string, i: number) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>
    </motion.div>
  );
}
