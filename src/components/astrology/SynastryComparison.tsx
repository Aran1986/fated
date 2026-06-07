import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function SynastryComparison() {
  const { t, locale } = useLanguage();
  const [partnerName, setPartnerName] = useState("");
  const [partnerDob, setPartnerDob] = useState("");
  const [partnerImage, setPartnerImage] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [result, setResult] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);

  // Debounced Search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (partnerName.length > 1 && !partnerImage) {
        fetch('/api/cosmos/crush/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: partnerName })
        }).then(res => res.json()).then(data => {
            if (data.results) setSuggestions(data.results);
        });
      } else {
        setSuggestions([]);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [partnerName, partnerImage]);

  const selectSuggestion = (sug: any) => {
    setPartnerName(sug.name);
    setPartnerDob(sug.dob);
    setPartnerImage(sug.image);
    setSuggestions([]);
  };

  const handleDobChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDob = e.target.value;
    setPartnerDob(newDob);
    
    // Auto query by dob
    if (newDob && !partnerImage) {
       fetch('/api/cosmos/crush/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dob: newDob })
       }).then(res => res.json()).then(data => {
           if (data.results && data.results.length > 0) {
               setSuggestions(data.results);
           }
       });
    }
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPartnerName(e.target.value);
    setPartnerImage(null); // clear image on edit
  };

  const calculate = async () => {
    if (!partnerName || !partnerDob) return;
    setAnalyzing(true);
    
    try {
        const userId = localStorage.getItem('astralUserId') || 'anonymous';
        const res = await fetch('/api/cosmos/crush/calculate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId,
                partnerName,
                partnerDob,
                partnerImage,
                locale
            })
        });
        const data = await res.json();
        if (!res.ok) {
           alert(data.error);
        } else {
           setResult(data);
        }
    } catch (e) {
        console.error(e);
    } finally {
        setAnalyzing(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
      {result ? (
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden cosmic-border text-center">
            <h2 className="font-display text-lg font-bold mb-4 text-cosmic-gold uppercase tracking-wider">{t('synastry.result.title', 'Soul Frequency')}</h2>
            
            {partnerImage && (
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 rounded-full border-2 border-cosmic-gold/50 overflow-hidden shadow-lg object-cover">
                     <img src={partnerImage} alt={partnerName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                </div>
            )}

            <div className="flex justify-center items-center mb-6">
               <div className="relative w-32 h-32 flex items-center justify-center">
                  <div className="absolute inset-0 border-4 border-cosmic-gold/30 rounded-full animate-pulse"></div>
                  <div className="absolute inset-2 border-4 border-dashed border-mystic-purple/50 rounded-full animate-[spin_10s_linear_infinite]"></div>
                  <span className="font-display font-black text-4xl text-white drop-shadow-[0_0_10px_rgba(255,215,0,0.5)]">{result.score}%</span>
               </div>
            </div>

            <p className="text-sm text-gray-300 leading-relaxed font-serif italic mb-6">
              {result.text}
            </p>

            <button onClick={() => {
                setResult(null);
                setPartnerImage(null);
                setPartnerName("");
                setPartnerDob("");
            }} className="w-full py-3 bg-white/5 border border-white/10 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-white/10">{t('crush.try', 'Try Another')}</button>
        </div>
      ) : (
        <div className="bg-[#1a1a24] border border-white/5 rounded-2xl p-6">
           <h2 className="font-display font-bold text-center text-lg mb-2">{t('crush.title', 'Crush Synastry Test')}</h2>
           <p className="text-xs text-center text-gray-400 mb-6 font-serif">{t('crush.subtitle', 'Enter the details of a crush or celebrity to calculate your frequency alignment.')}</p>
           
           <div className="space-y-4 mb-6 relative">
             <div className="relative">
               <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">{t('crush.name', 'Entity Name')}</label>
               <input type="text" value={partnerName} onChange={handleNameChange} placeholder={t('crush.namePlaceholder', 'e.g. Taylor Swift')} className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-cosmic-gold transition-colors mt-1" />
               {suggestions.length > 0 && (
                 <div className="absolute top-full mt-1 w-full z-50 bg-[#1a1a24] border border-white/10 rounded-xl overflow-hidden shadow-xl">
                    {suggestions.map((s) => (
                       <button key={s.id} onClick={() => selectSuggestion(s)} className="w-full flex items-center gap-3 p-3 text-left hover:bg-white/5 transition-colors">
                          <img src={s.image} alt={s.name} className="w-8 h-8 rounded-full border border-white/20 object-cover" />
                          <div>
                            <p className="text-sm text-white font-medium">{s.name}</p>
                            <p className="text-xs text-gray-500">{s.dob}</p>
                          </div>
                       </button>
                    ))}
                 </div>
               )}
             </div>
             <div>
               <label className="text-xs font-bold uppercase tracking-widest text-gray-500 ml-1">{t('crush.dob', 'Birth Date')}</label>
               <input type="date" value={partnerDob} onChange={handleDobChange} className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-cosmic-gold transition-colors mt-1 [&::-webkit-calendar-picker-indicator]:invert" />
             </div>
           </div>

           {partnerImage && (
             <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center mb-6">
                 <div className="w-24 h-24 rounded-full border-4 border-mystic-purple/50 bg-black overflow-hidden shadow-[0_0_30px_rgba(157,78,221,0.2)]">
                     <img src={partnerImage} alt={partnerName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                 </div>
             </motion.div>
           )}

           <button 
            onClick={calculate}
            disabled={!partnerName || !partnerDob || analyzing}
            className="w-full bg-gradient-to-r from-mystic-purple to-cosmic-gold text-white font-bold uppercase tracking-widest py-3.5 rounded-xl shadow-[0_0_20px_rgba(157,78,221,0.3)] disabled:opacity-50 flex items-center justify-center gap-2"
           >
             {analyzing ? <><Sparkles className="w-4 h-4 animate-spin"/> {t('crush.calculating', 'Calculating Matrix...')}</> : t('crush.btn', 'Synthesize Alignment (1 Token)')}
           </button>
        </div>
      )}
    </motion.div>
  );
}
