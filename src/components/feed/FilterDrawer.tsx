import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { motion, AnimatePresence } from 'motion/react';
import { Filter, X } from 'lucide-react';
import Button from '../ui/Button';

export interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: any) => void;
}

export default function FilterDrawer({ isOpen, onClose, onApply }: FilterDrawerProps) {
  const { t } = useLanguage();
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 inset-x-0 bg-[#1a1a24] rounded-t-3xl border-t border-white/10 shadow-2xl z-[101] p-6 max-h-[85vh] overflow-y-auto custom-scrollbar cosmic-border max-w-md mx-auto"
          >
            <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-6 pointer-events-none" />
            
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
                <Filter className="w-5 h-5 text-mystic-purple" />
                Cosmic Filters
              </h2>
              <button onClick={onClose} className="p-2 text-gray-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Distance */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-semibold text-gray-300">{t("feed.maxDistance", "Maximum Distance")}</label>
                  <span className="text-sm text-mystic-purple font-bold">50 km</span>
                </div>
                <input type="range" min="1" max="100" defaultValue="50" className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-mystic-purple" />
              </div>

              {/* Age Range */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-semibold text-gray-300">{t("feed.ageRange", "Age Range")}</label>
                  <span className="text-sm text-mystic-purple font-bold">18 - 35</span>
                </div>
                <input type="range" min="18" max="99" defaultValue="35" className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-mystic-purple" />
              </div>

              {/* Zodiac Elements */}
              <div>
                <label className="text-sm font-semibold text-gray-300 block mb-3">{t("feed.preferredElements", "Preferred Elements")}</label>
                <div className="grid grid-cols-2 gap-2">
                  {['Fire', 'Earth', 'Air', 'Water'].map(el => (
                    <button key={el} className="bg-white/5 border border-white/10 rounded-xl py-2 px-4 text-sm font-medium text-gray-300 hover:bg-white/10 hover:border-mystic-purple/50 transition-colors text-center">
                      {el}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex gap-3 pb-8">
                <Button variant="ghost" onClick={onClose} className="flex-1">{t("feed.clear", "Clear")}</Button>
                <Button variant="primary" onClick={() => onApply({})} className="flex-[2]">{t("feed.apply", "Apply Filters")}</Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
