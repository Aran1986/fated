import React from 'react';
import { motion } from 'motion/react';
import clsx from 'clsx';

export interface CosmicLoaderProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  className?: string;
}

export default function CosmicLoader({ size = 'md', text, className }: CosmicLoaderProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-16 h-16',
    lg: 'w-24 h-24'
  };

  return (
    <div className={clsx("flex flex-col items-center justify-center gap-4 cursor-default", className)}>
      <div className={clsx("relative", sizeClasses[size])}>
        {/* Core star */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="absolute inset-0 m-auto bg-mystic-purple rounded-full blur-[2px]"
          style={{ width: '25%', height: '25%' }}
        />
        
        {/* Inner orbit */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
          className="absolute inset-0 border-2 border-t-cosmic-gold border-r-transparent border-b-transparent border-l-transparent rounded-full opacity-70"
        />
        
        {/* Outer orbit */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
          className="absolute inset-0 border-2 border-t-transparent border-r-mystic-purple border-b-mystic-purple border-l-transparent rounded-full scale-75 opacity-50"
        />
      </div>
      
      {text && (
        <motion.p 
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          className="text-sm font-medium text-mystic-purple font-display tracking-widest uppercase"
        >
          {text}
        </motion.p>
      )}
    </div>
  );
}
