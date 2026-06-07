import React from 'react';
import { X, Heart, Star } from 'lucide-react';
import { motion } from 'motion/react';
import clsx from 'clsx';

export interface MatchActionControlsProps {
  onPass?: () => void;
  onLike?: () => void;
  onSuperLike?: () => void;
  className?: string;
}

export default function MatchActionControls({ onPass, onLike, onSuperLike, className }: MatchActionControlsProps) {
  return (
    <div className={clsx("flex items-center justify-center gap-6", className)}>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onPass}
        className="w-14 h-14 rounded-full bg-black/40 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-black/60 shadow-lg backdrop-blur-md transition-colors"
      >
        <X className="w-6 h-6" />
      </motion.button>
      
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onSuperLike}
        className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-mystic-purple flex items-center justify-center text-white shadow-lg shadow-mystic-purple/20 transition-all z-10"
      >
        <Star className="w-5 h-5 fill-current" />
      </motion.button>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onLike}
        className="w-16 h-16 rounded-full bg-gradient-to-br from-pink-500 to-red-500 flex items-center justify-center text-white shadow-lg shadow-pink-500/20 transition-all"
      >
        <Heart className="w-7 h-7 fill-current" />
      </motion.button>
    </div>
  );
}
