import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Star } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function AdBanner() {
  const { direction } = useLanguage();
  const [adData, setAdData] = useState<any>(null);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let isMounted = true;
    let inFlight = false;

    const fetchAd = async () => {
      if (!isMounted || inFlight) return;
      inFlight = true;
      try {
        const res = await fetch('/api/ad-oracle', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userState: { pathname: window.location.pathname } })
        });
        if (!res.ok) throw new Error(`Ad oracle HTTP ${res.status}`);
        const data = await res.json();
        if (isMounted) {
          setAdData(data);
          let expiresIn = data.expires_in_seconds || 3600;
          if (expiresIn < 10) expiresIn = 10;
          timeoutId = setTimeout(fetchAd, expiresIn * 1000);
        }
      } catch {
        if (isMounted) {
          timeoutId = setTimeout(fetchAd, 60000);
        }
      } finally {
        inFlight = false;
      }
    };

    fetchAd();

    return () => {
      isMounted = false;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  if (!adData || !adData.content) {
    return <div className="w-full h-8 bg-[#1a1a24] border-t border-white/5 pb-safe" />;
  }

  // Repeat the content multiple times to ensure seamless infinite scrolling
  const tickerItems = new Array(8).fill(adData.content);

  const bgColor = adData.content.style?.bg_color || '#1a1a24';
  const textColor = adData.content.style?.text_color || '#ffffff';
  const animateClass = adData.content.style?.animation_effect === 'subtle-pulse' ? 'animate-pulse' : '';

  return (
    <div 
      className="w-full h-8 border-t border-white/5 overflow-hidden relative flex items-center pb-safe"
      style={{ backgroundColor: bgColor }}
    >
       <motion.div
         className="flex whitespace-nowrap items-center w-max"
         animate={{ x: direction === 'rtl' ? ["0%", "50%"] : ["0%", "-50%"] }}
         transition={{ ease: "linear", duration: 30, repeat: Infinity }}
       >
         {tickerItems.map((item, idx) => (
           <button
             type="button"
             key={`ad-${idx}`}
             onClick={() => window.open(item.cta_link, '_blank')}
             className="flex items-center gap-2 px-6 transition-colors hover:opacity-80"
             style={{ color: textColor }}
           >
             <Star className={`w-3 h-3 ${animateClass}`} style={{ color: textColor }} />
             <span className="text-[10px] font-bold uppercase tracking-widest">{item.title}</span>
             <span className="mx-2 text-white/20 text-[10px]">♦</span>
           </button>
         ))}
       </motion.div>
    </div>
  );
}
