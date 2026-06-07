import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface MatchPortraitProps {
  url: string;
  photos?: string[];
  alt: string;
  onClick?: () => void;
}

export default function MatchPortrait({ url, photos, alt, onClick }: MatchPortraitProps) {
  const images = photos && photos.length > 0 ? [url, ...photos.filter(p => p !== url)] : [url];
  const [currentIndex, setCurrentIndex] = useState(0);

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="h-80 w-full relative cursor-pointer overflow-hidden group" onClick={onClick}>
      <AnimatePresence initial={false}>
        <motion.img 
          key={currentIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          src={images[currentIndex]} 
          alt={`${alt} photo ${currentIndex + 1}`} 
          className="w-full h-full object-cover absolute inset-0 transition-transform duration-700 group-hover:scale-105" 
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-t from-astral-dark via-astral-dark/40 to-transparent pointer-events-none" />

      {images.length > 1 && (
        <>
          <div className="absolute top-2 inset-x-0 flex justify-center gap-1 z-20 px-4">
            {images.map((_, i) => (
              <div 
                key={i} 
                className={`flex-1 h-1 rounded-full transition-all duration-300 ${i === currentIndex ? 'bg-white' : 'bg-white/30'}`}
              />
            ))}
          </div>

          <div className="absolute inset-0 z-10 flex text-white opacity-0 hover:opacity-100 transition-opacity">
            <button onClick={prevImage} className="flex-1 flex justify-start items-center p-2 bg-gradient-to-r from-black/40 to-transparent">
              <ChevronLeft className="w-8 h-8 drop-shadow-md bg-black/20 rounded-full p-1" />
            </button>
            <button onClick={nextImage} className="flex-1 flex justify-end items-center p-2 bg-gradient-to-l from-black/40 to-transparent">
              <ChevronRight className="w-8 h-8 drop-shadow-md bg-black/20 rounded-full p-1" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
