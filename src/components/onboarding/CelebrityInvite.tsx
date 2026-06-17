import { useLanguage } from '../../contexts/LanguageContext';
import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Star, Sparkles, ArrowRight, Target } from 'lucide-react';
import LanguageDropdown from '../ui/LanguageDropdown';

export default function CelebrityMatchInvite() {
  const { t } = useLanguage();

  const { code } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [userData, setUserData] = useState({ name: '', birthDate: '', time: '' });
  const [matchData, setMatchData] = useState<{name: string, score: number, desc: string} | null>(null);

  const celebrities = [
    { name: "Zendaya", element: "Earth" },
    { name: "Timothée Chalamet", element: "Water" },
    { name: "Rihanna", element: "Water" },
    { name: "Harry Styles", element: "Air" },
    { name: "Anya Taylor-Joy", element: "Fire" }
  ];

  const calculateMatch = (e: React.FormEvent) => {
    e.preventDefault();
    // Deterministic mock based on name length
    const celebIndex = (userData.name.length + userData.birthDate.length) % celebrities.length;
    const celeb = celebrities[celebIndex];
    setMatchData({
      name: celeb.name,
      score: 85 + (userData.name.length % 15),
      desc: t('invite.celebMatchDesc', `Your elemental balances align perfectly with {name}'s cosmic placements. Your chart reveals shared karmic themes of creativity and hidden determination.`).replace('{name}', celeb.name)
    });
    setStep(1);
  };

  const proceedToSignup = () => {
    navigate(`/onboarding?ref=${code}&name=${encodeURIComponent(userData.name)}&date=${encodeURIComponent(userData.birthDate)}&time=${encodeURIComponent(userData.time)}`);
  };

  return (
    <div className="flex flex-col h-full bg-black text-white p-6 justify-center max-w-md mx-auto relative relative">
      <div className="absolute top-4 right-4 z-50">
        <LanguageDropdown />
      </div>
      {step === 0 ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full">
          <div className="text-center mb-8 pt-10">
            <div className="w-16 h-16 bg-mystic-purple/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-mystic-purple/50">
              <Star className="w-8 h-8 text-cosmic-gold" />
            </div>
            <h1 className="text-3xl font-display font-bold mb-2">{t("onboard.cosmicTwin", "Cosmic Twin")}</h1>
            <p className="text-gray-400 text-sm">{t('onboard.celebDesc', 'Discover which iconic aura matches yours perfectly. Calculated using ancient placement matrices.')}</p>
          </div>

          <form onSubmit={calculateMatch} className="space-y-4">
             <div>
                <label className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1 block">{t("onboard.fullName", "Full Name")}</label>
                <input 
                  required 
                  type="text" 
                  value={userData.name}
                  onChange={e => setUserData({...userData, name: e.target.value})}
                  className="w-full bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple/50"
                  placeholder="Enter your name"
                />
             </div>
             <div>
                <label className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1 block">{t("onboard.birthDate", "Birth Date")}</label>
                <input 
                  required 
                  type="text" 
                  onFocus={(e) => { e.target.type = 'date'; }}
                  onBlur={(e) => { if (!e.target.value) e.target.type = 'text'; }}
                  placeholder={t('crush.dateFormatPlaceholder', 'MM/DD/YYYY')}
                  value={userData.birthDate}
                  onChange={e => setUserData({...userData, birthDate: e.target.value})}
                  className="w-full bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple/50"
                />
             </div>
             <div>
                <label className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1 block">{t('onboard.birthTimeOpt', 'Birth Time (Optional)')}</label>
                <input 
                  type="time" 
                  value={userData.time}
                  onChange={e => setUserData({...userData, time: e.target.value})}
                  className="w-full bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple/50"
                />
             </div>
             <button type="submit" className="w-full bg-cosmic-gold text-black font-bold py-4 rounded-xl mt-4 flex items-center justify-center gap-2">
                {t('onboard.calcMatch', 'Calculate Match')} <Sparkles className="w-4 h-4" />
             </button>
          </form>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full text-center">
            <h2 className="text-sm font-bold text-mystic-purple uppercase tracking-widest mb-6 border border-mystic-purple/30 px-3 py-1 rounded-full inline-block">{t("onboard.analysisComplete", "Analysis Complete")}</h2>
            
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-cosmic-gold/20 blur-[50px] rounded-full" />
              <div className="font-display font-black text-6xl text-white mb-2">{matchData?.score}%</div>
              <div className="text-2xl font-bold text-cosmic-gold">{matchData?.name}</div>
            </div>

            <p className="text-gray-300 font-serif leading-relaxed mb-8">
              {matchData?.desc}
            </p>

            <div className="bg-[#1a1a24] border border-white/5 p-4 rounded-2xl mb-6">
               <h3 className="font-bold text-white flex items-center justify-center gap-2 mb-2">
                 <Target className="w-4 h-4 text-green-400" /> {t('onboard.realPeople', 'Real People Await')}
               </h3>
               <p className="text-xs text-gray-400">
                 {t('onboard.friendInvited', 'Your friend invited you to see who you match with in real life based on this exact matrix.')}
               </p>
            </div>

            <button onClick={proceedToSignup} className="w-full bg-white text-black hover:bg-gray-200 font-bold py-4 rounded-xl transition-colors">
               {t('onboard.unlockCosmic', 'Unlock My Cosmic Profile')}
            </button>
        </motion.div>
      )}
    </div>
  );
}
