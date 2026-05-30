import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface PhotoCarouselModalProps {
  photos: string[];
  onClose: () => void;
  isOpen: boolean;
}

export default function PhotoCarouselModal({ photos, onClose, isOpen }: PhotoCarouselModalProps) {
  if (!isOpen || !photos || photos.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[110] bg-black/95 backdrop-blur-md flex flex-col justify-center"
        onClick={onClose}
      >
        {/* Header Action */}
        <div className="absolute top-4 right-4 z-50">
          <button 
            onClick={onClose} 
            className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Swipeable Carousel View */}
        <div className="snap-x snap-mandatory flex overflow-x-auto w-full h-full items-center hide-scrollbar" onClick={(e) => e.stopPropagation()}>
          {photos.map((photo: string, idx: number) => (
            <div key={idx} className="snap-center shrink-0 w-full max-h-[80vh] flex items-center justify-center p-4">
              <img src={photo} className="max-w-full max-h-full object-contain rounded-xl shadow-2xl" alt={`View ${idx + 1}`} />
            </div>
          ))}
        </div>
        
        {/* Pagination Dots */}
        {photos.length > 1 && (
            <div className="absolute bottom-10 inset-x-0 flex justify-center gap-2 z-20 pointer-events-none">
                {photos.map((_: any, idx: number) => (
                <div key={idx} className="w-2.5 h-2.5 rounded-full bg-white/50 border border-white/20 shadow-sm" />
                ))}
            </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
