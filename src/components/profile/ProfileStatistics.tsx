import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Eye, Heart, Orbit } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function ProfileStatistics() {
  const { t } = useLanguage();
  const [stats, setStats] = useState({ views: 0, likes: 0, cosmicMatches: 0 });

  useEffect(() => {
    // In a real app, this would fetch from a reliable real-world endpoint
    setStats({
      views: Math.floor(Math.random() * 500) + 120,
      likes: Math.floor(Math.random() * 80) + 30,
      cosmicMatches: Math.floor(Math.random() * 15) + 5
    });
  }, []);

  return (
    <div className="bg-[#1a1a24] border border-white/5 p-5 rounded-2xl">
      <h3 className="font-semibold text-gray-300 uppercase tracking-widest text-xs mb-4">{t('profile.statsTitle', 'Cosmic Impressions')}</h3>
      <div className="grid grid-cols-3 gap-4">
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mb-2">
            <Eye className="w-5 h-5 text-gray-400" />
          </div>
          <span className="font-display font-bold text-xl text-white">{stats.views}</span>
          <span className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">{t('profile.views', 'Views')}</span>
        </div>
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mb-2">
            <Heart className="w-5 h-5 text-rose-400" />
          </div>
          <span className="font-display font-bold text-xl text-white">{stats.likes}</span>
          <span className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">{t('profile.likes', 'Likes')}</span>
        </div>
        <div className="flex flex-col items-center">
          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mb-2">
            <Orbit className="w-5 h-5 text-cosmic-gold" />
          </div>
          <span className="font-display font-bold text-xl text-white">{stats.cosmicMatches}</span>
          <span className="text-[10px] text-gray-500 uppercase tracking-widest mt-1 text-center">{t('profile.soulTies', 'Soul Ties')}</span>
        </div>
      </div>
    </div>
  );
}
