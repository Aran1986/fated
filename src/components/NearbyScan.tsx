import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Navigation, Orbit, Radar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

export default function NearbyScan() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [scanning, setScanning] = useState(true);
  const [foundMatches, setFoundMatches] = useState<any[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setScanning(false);
      // Mock matches nearby
      fetch('/api/matches').then(res => res.json()).then(data => {
        setFoundMatches(data.matches.map((m: any) => ({
          ...m,
          distance: (Math.random() * 5 + 0.5).toFixed(1) // random distance 0.5km to 5.5km
        })));
      });
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleLocationUnlock = async (matchId: string) => {
     const userId = localStorage.getItem('astralUserId');
     if (!userId) return;
     try {
       const res = await fetch('/api/nearby/unlock-location', {
         method: 'POST',
         headers: {'Content-Type': 'application/json'},
         body: JSON.stringify({ userId, matchId })
       });
       const data = await res.json();
       if (!res.ok) {
         alert(data.error);
       } else {
         navigate(`/profile?id=${matchId}`);
       }
     } catch (e) {
       console.error(e);
     }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-astral-dark px-6 pb-20">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-mystic-purple/10 via-astral-dark to-astral-dark pointer-events-none" />
      
      <div className="text-center z-10 mb-12">
        <h1 className="font-display font-bold text-2xl mb-2 flex items-center justify-center gap-2">
          <Navigation className="w-6 h-6 text-mystic-purple" />
          Cosmic Radar
        </h1>
        <p className="text-sm text-gray-400">{t('nearby.desc', 'Discover energies in your immediate orbit.')}</p>
      </div>

      <div className="relative w-64 h-64 flex items-center justify-center">
        {/* Radar Rings */}
        <div className="absolute inset-0 border border-mystic-purple/20 rounded-full" />
        <div className="absolute inset-8 border border-mystic-purple/30 rounded-full" />
        <div className="absolute inset-16 border border-mystic-purple/40 rounded-full" />
        <div className="absolute w-4 h-4 bg-mystic-purple rounded-full shadow-[0_0_20px_#8B5CF6]" />
        
        {/* Radar Sweep Animation */}
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
          className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent to-mystic-purple/20 origin-right clip-half rounded-full"
          style={{ clipPath: 'polygon(50% 50%, 100% 0, 100% 100%)' }}
        />

        {/* Found Matches Nodes */}
        <AnimatePresence>
          {!scanning && foundMatches.map((match, i) => {
            const angle = (i * 120) * (Math.PI / 180);
            const radius = 80 + Math.random() * 20;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            return (
              <motion.div
                key={match.id}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.2, type: "spring", stiffness: 200 }}
                className="absolute w-12 h-12 rounded-full border-2 border-cosmic-gold shadow-[0_0_15px_rgba(245,158,11,0.5)] cursor-pointer hover:z-20 hover:scale-110 transition-transform"
                style={{ translateX: x, translateY: y }}
                onClick={() => handleLocationUnlock(match.id)}
              >
                <img src={match.profile_picture_url} alt="" className="w-full h-full rounded-full object-cover" />
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-black/80 px-2 py-0.5 rounded text-[10px] whitespace-nowrap border border-white/5">
                  {match.distance} km
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="mt-16 text-center z-10 w-full">
        {scanning ? (
          <p className="text-mystic-purple font-mono uppercase tracking-widest text-xs animate-pulse">{t('nearby.scanning', 'Scanning celestial frequencies nearby...')}</p>
        ) : (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white/5 p-4 rounded-2xl border border-white/10 text-left w-full">
            <h3 className="font-display font-medium text-lg mb-3">{t('nearby.entities', 'Entities Nearby')}</h3>
            <div className="flex flex-col gap-3">
              {foundMatches.map(m => (
                <div key={m.id} className="flex justify-between items-center bg-black/40 p-3 rounded-xl cursor-pointer hover:bg-white/5 transition-colors" onClick={() => handleLocationUnlock(m.id)}>
                   <div className="flex items-center gap-3">
                     <img src={m.profile_picture_url} className="w-10 h-10 rounded-full object-cover" alt="" />
                     <div>
                       <p className="font-bold text-sm leading-tight">{m.full_name}</p>
                       <p className="text-[10px] text-gray-400 mt-0.5 flex gap-1"><MapPin className="w-3 h-3" /> {m.distance} {t('nearby.away', 'km away')}</p>
                     </div>
                   </div>
                   <button className="bg-mystic-purple/20 text-mystic-purple px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest">{t('nearby.connect', 'Connect')}</button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
