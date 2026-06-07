import React from 'react';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export interface HoroscopeViewProps {
  sign: string;
  dailyText?: string;
  weeklyText?: string;
  mood?: string;
  luckyColor?: string;
  luckyNumber?: string;
}

export default function HoroscopeView({ sign, dailyText, weeklyText, mood, luckyColor, luckyNumber }: HoroscopeViewProps) {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-cosmic-gold tracking-wide capitalize">{t(`zodiac.${sign.toLowerCase()}`, sign)}</h2>
          <p className="text-xs text-gray-400 tracking-widest uppercase mt-1">{t('deep.cosmicForecast', 'Cosmic Forecast')}</p>
        </div>
        <Sparkles className="w-8 h-8 text-mystic-purple animate-pulse" />
      </div>

      <div className="flex gap-2 mb-2 w-full overflow-x-auto hide-scrollbar pb-2">
        {mood && (
          <div className="bg-[#1a1a24] border border-white/5 py-1.5 px-3 rounded-full flex items-center justify-center shrink-0">
            <span className="text-xs text-gray-400 mr-2">{t('deep.mood', 'Mood:')}</span>
            <span className="text-xs font-bold text-white capitalize">{mood}</span>
          </div>
        )}
        {luckyColor && (
          <div className="bg-[#1a1a24] border border-white/5 py-1.5 px-3 rounded-full flex items-center justify-center shrink-0">
             <span className="text-xs text-gray-400 mr-2">{t('deep.color', 'Color:')}</span>
             <span className="text-xs font-bold capitalize" style={{ color: luckyColor }}>{luckyColor}</span>
          </div>
        )}
        {luckyNumber && (
           <div className="bg-[#1a1a24] border border-white/5 py-1.5 px-3 rounded-full flex items-center justify-center shrink-0">
             <span className="text-xs text-gray-400 mr-2">{t('deep.number', 'Number:')}</span>
             <span className="text-xs font-bold text-white">{luckyNumber}</span>
           </div>
        )}
      </div>

      <div className="bg-mystic-purple/10 border border-mystic-purple/20 p-5 rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-mystic-purple/20 blur-3xl pointer-events-none rounded-full" />
        <h3 className="font-bold text-sm tracking-widest uppercase text-mystic-purple mb-3 z-10 relative">{t('calendar.dailyInsight', 'Daily Insight')}</h3>
        <p className="text-[15px] font-serif text-gray-200 leading-relaxed z-10 relative">
          {dailyText || "The cosmos are shifting, bringing a surge of unexpected energy to your sector of deep connections. Trust the intuitive nudges you feel today—they are cosmic breadcrumbs guiding you toward a revelation."}
        </p>
      </div>

      {weeklyText && (
        <div className="bg-[#1a1a24]/50 border border-white/5 p-5 rounded-3xl">
          <h3 className="font-bold text-sm tracking-widest uppercase text-gray-500 mb-3">{t('calendar.weeklyTrajectory', 'Weekly Trajectory')}</h3>
          <p className="text-[14px] font-serif text-gray-400 leading-relaxed">
            {weeklyText}
          </p>
        </div>
      )}
    </div>
  );
}
