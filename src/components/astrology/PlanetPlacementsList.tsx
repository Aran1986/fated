import React from 'react';
import { motion } from 'motion/react';
import { Sun, Moon, Sparkles } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export interface Placement {
  planet: string;
  sign: string;
  house: number;
  degree: string;
  isRetrograde?: boolean;
}

export interface PlanetPlacementsListProps {
  placements: Placement[];
}

export default function PlanetPlacementsList({ placements }: PlanetPlacementsListProps) {
  const { t } = useLanguage();
  
  const getIcon = (planet: string) => {
    const pl = planet.toLowerCase();
    if (pl === 'sun') return <Sun className="w-4 h-4 text-cosmic-gold" />;
    if (pl === 'moon') return <Moon className="w-4 h-4 text-blue-300" />;
    return <Sparkles className="w-4 h-4 text-mystic-purple" />;
  };

  const getPlanetName = (name: string) => t(`planet.${name.toLowerCase()}`, name);
  const getZodiacName = (sign: string) => t(`zodiac.${sign.toLowerCase()}`, sign);

  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-display font-bold text-lg text-white mb-2 tracking-wide">{t('deep.placementsTitle', 'Planetary Placements')}</h3>
      
      <div className="grid grid-cols-1 gap-2">
        {placements.map((p, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            key={`${p.planet}-${idx}`}
            className="flex items-center justify-between p-3 bg-[#1a1a24] border border-white/5 rounded-2xl hover:border-mystic-purple/30 transition-colors"
          >
             <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10 shrink-0">
                  {getIcon(p.planet)}
                </div>
                <div>
                   <div className="flex items-center gap-1.5">
                     <span className="font-bold text-sm text-gray-200 capitalize">{getPlanetName(p.planet)}</span>
                     {p.isRetrograde && <span className="text-[10px] text-red-400 font-black" title={t('deep.retrograde', 'Retrograde')}>Rx</span>}
                   </div>
                   <div className="text-[11px] text-gray-400 uppercase tracking-wider">
                     {p.degree}
                   </div>
                </div>
             </div>

             <div className="text-right flex flex-col justify-center">
                <span className="text-sm font-bold text-cosmic-gold capitalize">{getZodiacName(p.sign)}</span>
                <span className="text-[11px] text-gray-500 uppercase tracking-widest">{t('deep.house', 'House')} {p.house}</span>
             </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
