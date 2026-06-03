import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Star, MapPin } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ProfileModalProps {
  profile: any;
  onClose: () => void;
  isOpen: boolean;
}

export default function ProfileModal({ profile, onClose, isOpen }: ProfileModalProps) {
  const { t } = useLanguage();
  
  const getZodiac = (sign: string) => sign ? t(`zodiac.${sign.toLowerCase()}`, sign) : '';
  const getLocation = (loc: string) => {
    if (!loc) return '';
    if (loc.includes('Los Angeles')) return t('loc.la', loc);
    if (loc.includes('London')) return t('loc.london', loc);
    if (loc.includes('Paris')) return t('loc.paris', loc);
    return loc;
  };

  if (!isOpen || !profile) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex flex-col justify-end"
        onClick={onClose}
      >
        <motion.div 
          initial={{ y: "100%" }} 
          animate={{ y: 0 }} 
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="bg-astral-dark border-t border-white/10 w-full max-w-md mx-auto rounded-t-3xl overflow-hidden shadow-2xl relative max-h-[85vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button that is absolutely positioned above content so it stays visible */}
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 z-50 p-2 bg-black/60 backdrop-blur-md rounded-full text-white hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Scrollable inner content area to fix scrollbar bugs */}
          <div className="flex-1 overflow-y-auto hide-scrollbar relative pb-safe">
            <div className="relative w-full h-[55vh]">
               <div className="snap-x snap-mandatory flex overflow-x-auto w-full h-full hide-scrollbar relative">
                 {profile.photos && profile.photos.length > 0 ? (
                   profile.photos.map((photo: string, idx: number) => (
                     <div key={idx} className="snap-center shrink-0 w-full h-full relative">
                       <img src={photo} className="w-full h-full object-cover" alt={`${profile.full_name} ${idx + 1}`} />
                     </div>
                   ))
                 ) : (
                   <div className="snap-center shrink-0 w-full h-full relative">
                     <img src={profile.profile_picture_url} className="w-full h-full object-cover" alt={profile.full_name} />
                   </div>
                 )}
               </div>
               
               {/* Photo indicators if multiple photos */}
               {profile.photos && profile.photos.length > 1 && (
                 <div className="absolute bottom-16 inset-x-0 flex justify-center gap-1.5 z-20">
                   {profile.photos.map((_: any, idx: number) => (
                     <div key={idx} className="w-2 h-2 rounded-full bg-white/40 shadow-sm" />
                   ))}
                 </div>
               )}
               
               {/* Gradient overlay for text readability */}
               <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-astral-dark via-astral-dark/80 to-transparent pointer-events-none" />
            </div>

            <div className="px-6 pb-8 relative z-20 -mt-8">
              <div className="flex items-center gap-3 mb-1">
                <h2 className="font-display font-bold text-3xl">{t('format.name_age', '{name}, {age}').replace('{name}', profile.full_name).replace('{age}', String(profile.age || 24))}</h2>
                <div className="bg-mystic-purple/20 px-2 py-0.5 rounded-full flex items-center gap-1 border border-mystic-purple/30">
                  <Star className="w-3.5 h-3.5 text-cosmic-gold fill-cosmic-gold" />
                  <span className="text-[10px] uppercase font-bold text-mystic-purple">{profile.compatibility}%</span>
                </div>
              </div>
              
              {profile.location && (
                <p className="text-gray-300 text-sm font-medium mb-6 flex items-center gap-1.5 align-middle">
                  <MapPin className="w-4 h-4 text-emerald-400 inline-block mb-0.5" />
                  {getLocation(profile.location)}
                </p>
              )}

              <div className="flex gap-2 mb-6">
                <span className="text-xs font-semibold uppercase tracking-wider bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-gray-200">☀️ {getZodiac(profile.sun_sign)}</span>
                <span className="text-xs font-semibold uppercase tracking-wider bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-gray-200">🌙 {getZodiac(profile.moon_sign)}</span>
              </div>

              <div className="glass-panel p-5 rounded-xl border-l-2 border-l-mystic-purple shadow-sm">
                <h3 className="text-[10px] uppercase text-mystic-purple font-bold tracking-widest mb-2">{t('profile.bio', 'Cosmic Bio')}</h3>
                <p className="text-sm text-gray-200 leading-relaxed font-medium">
                  {profile.bio || t('profile.empty', 'This cosmic entity is mysterious.')}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
