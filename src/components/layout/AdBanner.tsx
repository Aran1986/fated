import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star } from 'lucide-react';

const ads = [
  { id: 1, text: "⭐ Unlock Astral Premium! 50% Off", link: "https://example.com/premium", color: "from-mystic-purple to-[#4ecdc4]", graphic: true },
  { id: 2, text: "🚀 Discover our new dating app!", link: "https://example.com/app2", color: "from-[#ff6b6b] to-cosmic-gold", graphic: false },
  { id: 3, text: "✨ 10 Daily Tokens for playing now!", link: "https://example.com/play", color: "from-blue-500 to-mystic-purple", graphic: true },
];

export default function AdBanner() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % ads.length);
    }, 4000); // Rotate every 4 seconds
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full h-8 overflow-hidden relative cursor-pointer group pb-safe">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -20, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className={`absolute inset-0 w-full h-full bg-gradient-to-r ${ads[currentIndex].color} flex items-center justify-center`}
          onClick={() => window.open(ads[currentIndex].link, '_blank')}
        >
          {/* Ticker animation container inside for extra visual flair */}
          <div className="w-full flex items-center justify-center gap-2 overflow-hidden px-4">
             {ads[currentIndex].graphic && <Star className="w-3 h-3 text-white flex-shrink-0 animate-pulse" />}
             <span className="text-[10px] sm:text-xs font-bold text-white uppercase tracking-wider truncate">
               {ads[currentIndex].text}
             </span>
             {ads[currentIndex].graphic && <Star className="w-3 h-3 text-white flex-shrink-0 animate-pulse" />}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
