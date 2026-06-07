import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import clsx from 'clsx';
import IconButton from './IconButton';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  position?: 'center' | 'bottom';
  className?: string;
  hideCloseButton?: boolean;
}

export default function Modal({
  isOpen,
  onClose,
  children,
  position = 'center',
  className,
  hideCloseButton = false
}: ModalProps) {
  // Prevent scrolling when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const variants = {
    center: {
      initial: { opacity: 0, scale: 0.95, y: 20 },
      animate: { opacity: 1, scale: 1, y: 0 },
      exit: { opacity: 0, scale: 0.95, y: 20 }
    },
    bottom: {
      initial: { opacity: 0, y: '100%' },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: '100%' }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center items-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={variants[position].initial}
            animate={variants[position].animate}
            exit={variants[position].exit}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={clsx(
              "relative bg-[#1a1a24] sm:rounded-3xl border border-white/10 shadow-2xl overflow-hidden shadow-mystic-purple/20 w-full z-10",
              position === 'bottom' ? "rounded-t-3xl mt-auto border-b-0" : "max-w-md m-4 rounded-3xl",
              className
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {position === 'bottom' && (
              <div className="w-12 h-1 bg-white/20 rounded-full mx-auto my-3 pointer-events-none" />
            )}
            {!hideCloseButton && (
              <IconButton
                onClick={onClose}
                variant="ghost"
                className="absolute top-4 right-4 z-20 text-gray-400"
              >
                <X className="w-5 h-5" />
              </IconButton>
            )}
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
