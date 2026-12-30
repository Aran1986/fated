import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import TarotCardFlipAnimation from './TarotCardFlipAnimation';

export default function TarotDeckView() {
  const [cards, setCards] = useState<any[]>([]);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [interpretation, setInterpretation] = useState<string | null>(null);
  const [isInterpreting, setIsInterpreting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const { t, locale } = useLanguage();

  useEffect(() => {
    fetch(`/api/tarot/3card?locale=${locale}`)
      .then(res => res.json())
      .then(data => { if (data.spread) setCards(data.spread); })
      .catch(() => {});
  }, [locale]);

  const handleReveal = (index: number) => {
    if (revealed[index]) return;
    const next = { ...revealed, [index]: true };
    setRevealed(next);
    if (Object.keys(next).length === 3 && cards.length === 3) {
      setIsInterpreting(true);
      setErrorMsg(null);
      fetch('/api/tarot/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cards, userId: localStorage.getItem('astralUserId') || 'guest_user', userLocale: locale })
      })
        .then(async res => {
          window.dispatchEvent(new Event('stardust-update'));
          const data = await res.json();
          if (!res.ok) {
            setErrorMsg(data.error || "Matrix Error");
          } else {
            setInterpretation(data.interpretation);
          }
          setIsInterpreting(false);
        })
        .catch(() => {
          setErrorMsg(locale.startsWith('fa') ? 'خطا در دریافت تفسیر تاروت.' : 'Failed to interpret tarot reading.');
          setIsInterpreting(false);
        });
    }
  };

  if (!cards.length) return <div className="text-center py-10 opacity-50"><Sparkles className="w-8 h-8 animate-spin mx-auto mb-2 text-cosmic-gold"/>{t('tarot.shuffling', 'Shuffling...')}</div>;

  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
      <p className="text-sm text-gray-300 mb-6 text-center italic">{t('tarot.subtitle', 'Take a deep breath and select each card to reveal your three-part temporal reading.')}</p>
      
      <div className="flex flex-col gap-10 mb-10">
        {cards.map((card, idx) => (
           <TarotCardFlipAnimation 
             key={card.id || idx}
             card={card}
             isVisible={!!revealed[idx]}
             onReveal={() => handleReveal(idx)}
           />
        ))}
      </div>

      <AnimatePresence>
        {isInterpreting && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-center py-6 border-t border-white/10">
             <Sparkles className="w-6 h-6 animate-spin mx-auto mb-3 text-mystic-purple" />
             <p className="font-serif text-gray-400 italic">{t('tarot.interpreting', 'The Oracle is interpreting your timeline...')}</p>
          </motion.div>
        )}

        {errorMsg && !isInterpreting && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-200 text-xs text-center">
            {errorMsg}
          </motion.div>
        )}
        
        {interpretation && !isInterpreting && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-8 glass-panel p-6 rounded-2xl border border-mystic-purple/30 shadow-[0_0_30px_rgba(157,78,221,0.1)]">
            <h3 className="font-display font-bold text-xl text-center mb-4 text-transparent bg-clip-text bg-gradient-to-r from-mystic-purple to-cosmic-gold">
              {t('tarot.heading', 'Your Cosmic Reading')}
            </h3>
            <div className="space-y-4 text-sm text-gray-200 leading-relaxed font-serif">
              {interpretation.split('\n\n').map((paragraph: string, i: number) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
