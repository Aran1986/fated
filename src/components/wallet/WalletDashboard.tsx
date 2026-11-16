import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowLeft, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import StardustPackages from './StardustPackages';
import TransactionHistory from './TransactionHistory';
import LanguageDropdown from '../ui/LanguageDropdown';
import WinWinModal from './WinWinModal';

export default function WalletDashboard() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [balance, setBalance] = useState(0);
  const [showWinWin, setShowWinWin] = useState(false);

  useEffect(() => {
    const fetchBalance = async () => {
       const userId = localStorage.getItem('astralUserId') || 'guest_user';
       try {
          const res = await fetch(`/api/tokens/balance`, { headers: {'x-user-id': userId} });
          if (res.ok) {
             const data = await res.json();
             setBalance(data.balance);
          }
       } catch {}
    };
    fetchBalance();
    window.addEventListener('stardust-update', fetchBalance);
    return () => window.removeEventListener('stardust-update', fetchBalance);
  }, [showWinWin]); // refresh balance when they return from win-win modal

  const handleTokenGained = (amount: number) => {
     // Trigger global update for StardustBalance
     window.dispatchEvent(new Event('stardust-update'));
  };

  return (
    <div className="min-h-screen flex flex-col p-6 space-y-6 pb-24 relative overflow-y-auto w-full">
      <div className="absolute top-0 right-0 w-64 h-64 bg-cosmic-gold/10 blur-[100px] pointer-events-none rounded-full" />
      
      <div className="relative z-10 w-full max-w-2xl mx-auto">
        <div className="w-full mb-4" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', direction: 'ltr' }}>
          <LanguageDropdown />
          <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <h1 className="font-display font-bold text-2xl mb-1">{t('wallet.title', 'Wallet')}</h1>
        <p className="text-xs text-gray-400 mb-6 font-serif">{t('wallet.subtitle', 'Manage your stardust reserves to empower cosmic interactions.')}</p>

        {/* Balance Card */}
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-panel p-6 rounded-3xl cosmic-border relative overflow-hidden mb-6 border-cosmic-gold/30">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,rgba(255,215,0,0.1)_0%,transparent_70%)] pointer-events-none" />
          <div className="flex flex-col items-center justify-center relative z-10 py-4">
             <span className="text-[10px] font-bold uppercase tracking-widest text-cosmic-gold mb-2">{t('wallet.balance', 'Current Balance')}</span>
             <div className="flex items-center justify-center gap-2">
                 <span className="font-display font-black text-5xl text-white drop-shadow-[0_0_15px_rgba(255,215,0,0.3)]">{balance}</span>
                 <Sparkles className="w-8 h-8 text-cosmic-gold animate-pulse" />
             </div>
          </div>
        </motion.div>

        {/* Daily Energy Quest Banner */}
        <button 
           onClick={() => setShowWinWin(true)}
           className="w-full bg-gradient-to-r from-cosmic-gold/10 to-transparent border border-cosmic-gold/20 text-white rounded-2xl p-4 flex items-center justify-between mb-4 hover:border-cosmic-gold/40 transition-all group relative overflow-hidden"
        >
           <div className="absolute top-0 right-0 w-32 h-32 bg-cosmic-gold/5 blur-3xl rounded-full" />
           <div className="text-left relative z-10">
              <div className="font-bold text-sm tracking-wide mb-1 text-cosmic-gold flex items-center gap-2">
                <Target className="w-4 h-4" />
                {t('wallet.dailyQuest', 'Daily Aura Calibration')}
              </div>
              <div className="text-[10px] text-gray-400 font-serif">{t('wallet.dailyQuestDesc', 'Answer up to 3 questions to earn micro-tokens.')}</div>
           </div>
           <div className="w-8 h-8 rounded-full bg-cosmic-gold/10 flex items-center justify-center relative z-10">
             <span className="text-xs font-bold text-white group-hover:scale-110 transition-transform">{t('wallet.goBtn', 'GO')}</span>
           </div>
        </button>

        {/* Promotions link */}
        <button 
           onClick={() => navigate('/referrals')}
           className="w-full bg-mystic-purple/10 border border-mystic-purple/30 text-white rounded-2xl p-4 flex items-center justify-between mb-8 hover:bg-mystic-purple/20 transition-all group"
        >
           <div className="text-left">
              <div className="font-bold text-sm tracking-wide mb-1 text-cosmic-gold group-hover:text-yellow-400 transition-colors">{t('wallet.earnFree', 'Earn Free Stardust')}</div>
              <div className="text-[10px] text-gray-400 font-serif">{t('wallet.inviteFriends', 'Invite friends & social bounties')}</div>
           </div>
           <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
             <Sparkles className="w-4 h-4 text-cosmic-gold" />
           </div>
        </button>

        {/* Packages */}
        <div className="mb-8">
           <StardustPackages />
        </div>

        {/* Transaction History */}
        <TransactionHistory />
      </div>

      <WinWinModal 
        isOpen={showWinWin}
        onClose={() => setShowWinWin(false)}
        onTokenGained={handleTokenGained}
      />
    </div>
  );
}
