import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Target, Battery, X, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export interface WinWinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTokenGained: (amount: number) => void;
}

export default function WinWinModal({ isOpen, onClose, onTokenGained }: WinWinModalProps) {
  const { t, locale } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState<any>(null);
  const [batteryPct, setBatteryPct] = useState(100);
  const [startTime, setStartTime] = useState(0);
  const [completedToday, setCompletedToday] = useState(0);
  const [dailyLimit, setDailyLimit] = useState(3);
  const [finished, setFinished] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  useEffect(() => {
    // Battery API check
    if (typeof (navigator as any).getBattery === 'function') {
      (navigator as any).getBattery().then((battery: any) => {
        setBatteryPct(Math.round(battery.level * 100));
        battery.addEventListener('levelchange', () => {
          setBatteryPct(Math.round(battery.level * 100));
        });
      });
    }
  }, []);

  const fetchNextQuestion = async () => {
    setLoading(true);
    setErrorMsg("");
    setStartTime(Date.now());
    try {
      const userId = localStorage.getItem('astralUserId') || 'anonymous';
      const response = await fetch(`/api/win-win/next?lang=${locale}&userId=${userId}`);
      const data = await response.json();
      if (response.status === 429) {
        setFinished(true);
        if (data.message) setErrorMsg(data.message);
      } else if (data.question) {
        setQuestion(data.question);
      } else {
        setFinished(true); 
      }
    } catch(err) {
      console.error(err);
      setErrorMsg("Connection error.");
      setFinished(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && !finished) {
      fetchNextQuestion();
    }
  }, [isOpen]);

  const handleAnswer = async (score: number) => {
    const latency = Date.now() - startTime;
    setLoading(true);
    
    try {
      const userId = localStorage.getItem('astralUserId') || 'anonymous';
      const response = await fetch('/api/win-win/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId, 
          question_core_id: question.question_core_id,
          variant_id: question.variant_id,
          selected_score: score,
          response_latency_ms: latency,
          device_battery_pct: batteryPct,
          interaction_context: "Win_Win_Daily_Quest"
        })
      });
      
      const data = await response.json();
      if (response.status === 429 || data.questions_answered_today >= data.daily_limit) {
        setFinished(true);
        if (data.rewarded_tokens && data.rewarded_tokens > 0) {
          onTokenGained(data.rewarded_tokens);
        }
      } else {
        setCompletedToday(data.questions_answered_today || 0);
        setDailyLimit(data.daily_limit || 3);
        if (data.rewarded_tokens && data.rewarded_tokens > 0) {
          onTokenGained(data.rewarded_tokens);
        }
        fetchNextQuestion();
      }
    } catch(err) {
      console.error(err);
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/80 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-astral-dark border border-white/10 rounded-3xl w-full max-w-sm overflow-hidden flex flex-col relative"
        >
          <button onClick={onClose} className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-white/5 text-gray-400 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
          
          <div className="p-6 pb-2 text-center relative z-0">
             <div className="w-12 h-12 mx-auto rounded-full bg-cosmic-gold/20 flex items-center justify-center mb-4 border border-cosmic-gold/30">
               <Target className="w-6 h-6 text-cosmic-gold animate-pulse" />
             </div>
             <h2 className="font-display font-bold text-xl text-white mb-1">{t('winwin.title', 'Daily Energy Quest')}</h2>
             <p className="text-xs text-gray-400 font-serif leading-relaxed px-2">
               {t('winwin.subtitle', 'Calibrate your cosmic aura by answering a few honest questions.')}
             </p>
          </div>
          
          <div className="p-6 pt-4 flex-1 flex flex-col justify-center">
            {finished ? (
               <div className="text-center py-6">
                 {errorMsg ? (
                    <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-4" />
                 ) : (
                    <Sparkles className="w-10 h-10 text-cosmic-gold mx-auto mb-4" />
                 )}
                 <h3 className="font-bold text-white mb-2">{errorMsg ? t('winwin.limit', 'Aura Cooling Down') : t('winwin.done', 'Aura Calibrated!')}</h3>
                 <p className="text-xs text-gray-400 mb-6">{errorMsg || t('winwin.reward', 'You have hit your daily limit and earned a micro-token reward.')}</p>
                 <button onClick={onClose} className="w-full bg-white text-black font-bold py-3 rounded-full hover:bg-gray-200 transition-colors">
                   {t('winwin.close', 'Claim & Return')}
                 </button>
               </div>
            ) : loading ? (
               <div className="flex flex-col items-center justify-center py-10 opacity-50">
                 <Loader2 className="w-8 h-8 text-white animate-spin mb-4" />
                 <span className="text-xs uppercase tracking-widest text-gray-400">{t('winwin.loading', 'Sensing vibrations...')}</span>
               </div>
            ) : question ? (
               <div className="flex flex-col">
                 <div className="bg-white/5 rounded-2xl p-5 mb-6 text-center border border-white/10 relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-mystic-purple/10 blur-3xl" />
                   <p className="text-sm text-white font-medium relative z-10 leading-relaxed font-serif">
                     {question.text || "When facing a difficult choice, do you rely more on intuition than logic?"}
                   </p>
                 </div>
                 
                 <div className="space-y-3">
                   {(question.options || [
                     { label: 'Always', score: 2 },
                     { label: 'Sometimes', score: 1 },
                     { label: 'Rarely', score: 0 }
                   ]).map((opt: any, i: number) => (
                     <button 
                       key={i} 
                       onClick={() => handleAnswer(opt.score)}
                       className="w-full bg-white/5 hover:bg-mystic-purple/20 border border-transparent hover:border-mystic-purple/30 text-white transition-all py-3 px-4 rounded-xl flex items-center justify-between group"
                     >
                       <span className="font-medium text-sm group-hover:text-mystic-purple">{opt.labelKey ? t(opt.labelKey, opt.label) : opt.label}</span>
                     </button>
                   ))}
                 </div>
                 
                 <div className="mt-8 flex items-center justify-between text-[10px] text-gray-500 uppercase tracking-widest px-2">
                   <span>{t('winwin.progress', 'Daily Progress: {current}/{total}').replace('{current}', String(completedToday)).replace('{total}', String(dailyLimit))}</span>
                   <div className="flex items-center gap-1">
                     <Battery className="w-3 h-3" /> {batteryPct}%
                   </div>
                 </div>
               </div>
            ) : (
               <div className="text-center py-8">
                 <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-3" />
                 <p className="text-xs text-white">{t('winwin.error', 'Unable to reach the oracle.')}</p>
               </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
