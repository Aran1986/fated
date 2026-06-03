import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Plus, Flame, X } from 'lucide-react';

import { useLanguage } from '../contexts/LanguageContext';

export default function TopHeader() {
  const [stardust, setStardust] = useState(100);
  const [isTopupModalOpen, setIsTopupModalOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const { locale, setLocale, t } = useLanguage();

  useEffect(() => {
    const fetchBalance = async () => {
       const userId = localStorage.getItem('astralUserId');
       if (!userId) return;
       try {
          const res = await fetch(`/api/wallet/${userId}`);
          const data = await res.json();
          setStardust(data.balance);
          localStorage.setItem('astralStardust', data.balance.toString());
       } catch {}
    };

    fetchBalance();
    
    const intervalId = setInterval(fetchBalance, 3000);

    const handleUpdate = () => {
       fetchBalance();
    };

    window.addEventListener('stardust-update', handleUpdate);
    
    return () => {
      clearInterval(intervalId);
      window.removeEventListener('stardust-update', handleUpdate);
    };
  }, []);

  const processPayment = async (gateway: string) => {
    if (selectedPackage === null) return;
    
    try {
      const res = await fetch("/api/payment/create-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: localStorage.getItem("astralUserId") || "test_user_id",
          packageType: selectedPackage,
          gatewayChoice: gateway
        })
      });
      const data = await res.json();
      
      if (res.ok && data.links) {
        const approve = data.links.find((l: any) => l.rel === "approve");
        if (approve) window.location.href = approve.href;
      } else if (res.ok && data.url) {
        window.location.href = data.url;
      } else {
        alert("Payment gateway is not fully configured yet. Please configure valid API keys in credentials.");
      }
    } catch (e) {
      alert("Failed to initiate payment. Please verify your internet connection or API configuraton.");
    }
  };

  return (
    <>
      <div className="fixed top-0 inset-x-0 h-16 z-50 bg-[#1a1a24]/80 backdrop-blur-md border-b border-white/5 grid grid-cols-3 items-center px-4 max-w-md mx-auto">
        <div className="flex items-center justify-start">
          <select 
             value={locale} 
             onChange={e => setLocale(e.target.value)}
             className="bg-black/40 text-gray-200 text-xs font-bold px-2 py-1.5 rounded-lg border border-white/10 outline-none focus:border-cosmic-gold appearance-none"
             style={{ backgroundImage: 'none' }}
          >
             <option value="en">EN</option>
             <option value="es">ES</option>
             <option value="fa">FA</option>
             <option value="fr">FR</option>
             <option value="de">DE</option>
             <option value="hi">HI</option>
             <option value="ja">JA</option>
             <option value="zh">ZH</option>
             <option value="ru">RU</option>
          </select>
        </div>

        <div className="flex items-center justify-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-mystic-purple to-cosmic-gold flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 tracking-wider">
            ASTRAL
          </span>
        </div>
        
        <div className="flex items-center justify-end">
          <button 
          onClick={() => setIsTopupModalOpen(true)}
          className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 transition-colors border border-cosmic-gold/20 px-3 py-1.5 rounded-full"
        >
          <Flame className="w-4 h-4 text-cosmic-gold" />
          <span className="font-bold text-cosmic-gold text-sm">{stardust}</span>
          <div className="w-4 h-4 bg-cosmic-gold rounded-full flex items-center justify-center ml-1">
            <Plus className="w-3 h-3 text-astral-dark" />
          </div>
        </button>
      </div>
      </div>

      {/* Topup Modal */}
      <AnimatePresence>
        {isTopupModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto" onClick={() => setIsTopupModalOpen(false)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-[#1a1a24] border border-cosmic-gold/30 shadow-[0_0_50px_rgba(255,215,0,0.1)] w-full max-w-sm rounded-3xl relative overflow-hidden my-auto" onClick={e => e.stopPropagation()}>
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-mystic-purple via-cosmic-gold to-mystic-purple"></div>
              <button onClick={() => setIsTopupModalOpen(false)} className="absolute top-4 right-4 p-2 bg-black/40 rounded-full hover:bg-white/10 z-10 transition-colors"><X className="w-4 h-4 text-gray-400" /></button>
              
              <div className="p-8 pb-4 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-cosmic-gold to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-cosmic-gold/20">
                  <Flame className="w-8 h-8 text-white fill-current" />
                </div>
                <h2 className="font-display font-bold text-2xl mb-2 text-transparent bg-clip-text bg-gradient-to-br from-cosmic-gold to-white">{t('wallet.get', 'Get Stardust')}</h2>
                <p className="text-gray-300 text-sm mb-6 max-w-[280px] mx-auto">{t('wallet.desc', 'Use Stardust to unlock deep chart readings, Oracle chats, and send cosmic gifts.')}</p>
              </div>

              {selectedPackage === null ? (
                <div className="flex flex-col gap-3 px-6 pb-8 h-[400px] overflow-y-auto w-[360px] max-w-full">
                   <button onClick={() => setSelectedPackage('starter_30')} className="bg-white/5 hover:bg-white/10 border border-white/10 p-4 rounded-2xl flex justify-between items-center transition-colors">
                      <div className="text-left">
                         <h3 className="font-bold text-lg flex items-center gap-2"><Flame className="w-4 h-4 text-cosmic-gold" /> 30 Tokens</h3>
                         <p className="text-xs text-gray-400">{t('wallet.starter', 'Starter Pack')}</p>
                      </div>
                      <span className="font-bold bg-white/10 px-3 py-1.5 rounded-xl">$1.99</span>
                   </button>
                   
                   <button onClick={() => setSelectedPackage('standard_90')} className="bg-white/5 hover:bg-white/10 border border-white/10 p-4 rounded-2xl flex justify-between items-center transition-colors">
                      <div className="text-left">
                         <h3 className="font-bold text-lg flex items-center gap-2"><Flame className="w-4 h-4 text-cosmic-gold" /> 90 Tokens</h3>
                         <p className="text-xs text-gray-400">{t('wallet.standard', 'Perfect for daily oracle readings and tarot exploration.')}</p>
                      </div>
                      <span className="font-bold bg-white/10 px-3 py-1.5 rounded-xl">$4.99</span>
                   </button>

                   <button onClick={() => setSelectedPackage('premium_220')} className="bg-mystic-purple/10 hover:bg-mystic-purple/20 border border-mystic-purple/50 p-4 rounded-2xl flex justify-between items-center transition-colors relative">
                      <div className="absolute -top-3 right-4 bg-mystic-purple text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">{t('wallet.popular', 'Popular')}</div>
                      <div className="text-left">
                         <h3 className="font-bold text-lg text-mystic-purple flex items-center gap-2"><Flame className="w-4 h-4 text-cosmic-gold" /> 220 Tokens</h3>
                         <p className="text-xs text-mystic-purple/70">{t('wallet.premium', 'Best value for massive cosmic testing and gifting.')}</p>
                      </div>
                      <span className="font-bold bg-mystic-purple px-3 py-1.5 rounded-xl text-white">$9.99</span>
                   </button>

                   <button onClick={() => setSelectedPackage('vip')} className="bg-gradient-to-r from-astral-dark to-mystic-purple/30 border border-mystic-purple/30 p-4 rounded-2xl flex justify-between items-center transition-colors">
                      <div className="text-left">
                         <h3 className="font-bold text-lg text-white">{t('wallet.vip', 'Pure VIP (30 Days)')}</h3>
                         <p className="text-xs text-gray-400">{t('wallet.vip_desc', 'Includes: Unlimited profile unblurs + Free precision nearby location unlocks.')}</p>
                      </div>
                      <span className="font-bold bg-white/10 px-3 py-1.5 rounded-xl text-white">$6.99/mo</span>
                   </button>

                   <button onClick={() => setSelectedPackage('vip_plus')} className="bg-gradient-to-r from-cosmic-gold/10 to-transparent hover:from-cosmic-gold/20 border border-cosmic-gold/30 p-4 rounded-2xl flex justify-between items-center transition-colors">
                      <div className="text-left">
                         <h3 className="font-bold text-base text-cosmic-gold">{t('wallet.vip_plus', 'VIP Plus Bundle')}</h3>
                         <p className="text-xs text-cosmic-gold/70">{t('wallet.vip_plus_desc', 'Includes: 30 Days VIP Access + 180 Bonus Stardust Tokens (Save 60%+).')}</p>
                      </div>
                      <span className="font-bold bg-gradient-to-r from-cosmic-gold to-orange-500 text-astral-dark px-3 py-1.5 rounded-xl text-sm">$12.99</span>
                   </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3 px-6 pb-8">
                   <h3 className="text-center text-white mb-4">{t('wallet.payment', 'Select Payment Method')}</h3>
                   <button onClick={() => processPayment('paypal')} className="bg-[#003087] hover:bg-[#001c52] text-white font-bold p-4 rounded-2xl flex justify-center items-center transition-colors">
                      {t('wallet.paypal', 'Pay with PayPal')}
                   </button>
                   <button onClick={() => processPayment('nowpayments')} className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold p-4 rounded-2xl flex justify-center items-center transition-colors">
                      {t('wallet.crypto', 'Pay with Crypto')}
                   </button>
                   <button onClick={() => setSelectedPackage(null)} className="text-gray-400 text-sm mt-2 hover:text-white transition-colors">
                      {t('wallet.back', 'Back')}
                   </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
