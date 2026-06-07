import React from 'react';
import { motion } from 'motion/react';

export interface RadarCanvasProps {
  children?: React.ReactNode;
}

export default function RadarCanvas({ children }: RadarCanvasProps) {
  return (
    <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center mx-auto">
      {/* Radar Background Rings */}
      <div className="absolute inset-0 border border-mystic-purple/10 rounded-full" />
      <div className="absolute inset-8 border border-mystic-purple/20 rounded-full" />
      <div className="absolute inset-16 border border-mystic-purple/30 rounded-full" />
      <div className="absolute inset-24 border border-mystic-purple/40 rounded-full" />
      
      {/* Center Core */}
      <div className="absolute w-4 h-4 bg-mystic-purple rounded-full shadow-[0_0_20px_#8B5CF6] z-10">
        <div className="absolute inset-0 bg-white/50 rounded-full animate-ping" />
      </div>
      
      {/* Radar Sweep Animation */}
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
        className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent to-mystic-purple/20 origin-right clip-half rounded-full z-0"
        style={{ clipPath: 'polygon(50% 50%, 100% 0, 100% 100%)' }}
      />
      
      {/* Pins and Overlays */}
      <div className="absolute inset-0 z-20">
        {children}
      </div>
    </div>
  );
}
