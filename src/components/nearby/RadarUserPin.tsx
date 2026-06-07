import React from 'react';
import { motion } from 'motion/react';

export interface RadarUserPinProps {
  key?: React.Key;
  id: string;
  imageUrl: string;
  distance: string | number;
  x: number;
  y: number;
  delay?: number;
  onClick: () => void;
  isActive?: boolean;
}

export default function RadarUserPin({ id, imageUrl, distance, x, y, delay = 0, onClick, isActive }: RadarUserPinProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: isActive ? 1.2 : 1 }}
      transition={{ delay, type: "spring", stiffness: 200 }}
      className={`absolute w-12 h-12 rounded-full cursor-pointer transition-all ${isActive ? 'z-30 ring-4 ring-cosmic-gold' : 'z-20 hover:z-30 hover:scale-110 border-2 border-cosmic-gold shadow-[0_0_15px_rgba(245,158,11,0.5)]'}`}
      style={{ 
        left: '50%',
        top: '50%',
        marginLeft: '-1.5rem', // Half width offset
        marginTop: '-1.5rem',  // Half height offset
        translateX: x, 
        translateY: y 
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Glowing aura */}
      <div className="absolute inset-[-10px] bg-cosmic-gold/20 rounded-full blur-sm pointer-events-none" />
      
      <img src={imageUrl} alt="" className="w-full h-full rounded-full object-cover relative z-10" />
      
      {/* Distance Label */}
      {!isActive && (
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-black/80 px-2 py-0.5 rounded text-[10px] whitespace-nowrap border border-white/5 pointer-events-none">
          {distance} km
        </div>
      )}
    </motion.div>
  );
}
