import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../../contexts/LanguageContext';
import SolanaPayModal from './SolanaPayModal';
import PaymentMethodModal from './PaymentMethodModal';

export interface StardustPackage {
  id: string;
  amount: number;
  bonus: number;
  price: string;
  priceValue: number;
  popular?: boolean;
  titleKey: string;
  descKey: string;
  defaultTitle: string;
  defaultDesc: string;
}

const packages: StardustPackage[] = [
  { id: '1', amount: 30, bonus: 0, price: '$1.99', priceValue: 1.99, titleKey: 'wallet.starter', defaultTitle: 'Starter Pack', descKey: 'wallet.starterDesc', defaultDesc: 'Basic entry tokens.' },
  { id: '2', amount: 90, bonus: 0, price: '$4.99', priceValue: 4.99, popular: true, titleKey: 'wallet.standard', defaultTitle: 'Standard Pack', descKey: 'wallet.standardDesc', defaultDesc: 'Perfect for daily oracle readings.' },
  { id: '3', amount: 220, bonus: 0, price: '$9.99', priceValue: 9.99, titleKey: 'wallet.premium', defaultTitle: 'Premium Pack', descKey: 'wallet.premiumDesc', defaultDesc: 'Best value for massive cosmic testing.' }
];

export default function StardustPackages() {
  const { t } = useLanguage();
  const [selectedPkg, setSelectedPkg] = useState<StardustPackage | null>(null);
  const [showMethodModal, setShowMethodModal] = useState(false);
  const [showSolanaModal, setShowSolanaModal] = useState(false);
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null);

  const userId = localStorage.getItem('astralUserId') || 'guest_user';

  const handleSelectPackage = (pkg: StardustPackage) => {
    setSelectedPkg(pkg);
    setShowMethodModal(true);
  };

  const handleSelectMethod = (method: 'paypal' | 'nowpayments' | 'solana') => {
    setShowMethodModal(false);
    if (method === 'solana') {
      setShowSolanaModal(true);
    } else {
      setPaymentNotice(`Integration for ${method} is coming soon! Please use Solana Pay for now.`);
      setTimeout(() => setPaymentNotice(null), 4000);
    }
  };

  const handleCloseAll = () => {
    setShowMethodModal(false);
    setShowSolanaModal(false);
    setSelectedPkg(null);
  };

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-gray-300 uppercase tracking-widest text-xs mb-2">
        {t('wallet.packages', 'Acquire Stardust')}
      </h3>
      {paymentNotice && (
        <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs text-center">
          {paymentNotice}
        </div>
      )}
      <div className="flex flex-col gap-3">
        {packages.map((pkg, i) => (
          <motion.div
            key={pkg.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => handleSelectPackage(pkg)}
            className={`border rounded-2xl p-4 flex justify-between items-center relative bg-[#1a1a24] ${pkg.popular ? 'border-cosmic-gold/50 shadow-[0_0_15px_rgba(255,215,0,0.15)] bg-cosmic-gold/5' : 'border-white/5 hover:border-white/20'} transition-colors cursor-pointer group`}
          >
            {pkg.popular && (
              <span className="absolute -top-2.5 right-4 bg-cosmic-gold text-black text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full z-10 shadow-lg">
                {t('wallet.popular', 'Most Popular')}
              </span>
            )}
            <div className="flex items-center gap-3">
               <div className={`w-10 h-10 rounded-full flex items-center justify-center ${pkg.popular ? 'bg-cosmic-gold/20 text-cosmic-gold' : 'bg-white/5 text-mystic-purple group-hover:text-white transition-colors'}`}>
                  <Sparkles className="w-5 h-5" />
               </div>
               <div className="flex flex-col text-left max-w-[180px]">
                  <h4 className="font-bold text-gray-200 text-sm">{t(pkg.titleKey, pkg.defaultTitle)}</h4>
                  <span className="font-display font-black text-xl text-white my-0.5">
                     {pkg.amount} {pkg.bonus > 0 && <span className="text-xs text-green-400 align-top uppercase tracking-wider">+{pkg.bonus}</span>}
                  </span>
                  <p className="text-xs text-gray-500 font-serif leading-tight">
                     {t(pkg.descKey, pkg.defaultDesc)}
                  </p>
               </div>
            </div>
            
            <div className={`text-sm font-bold rounded-xl px-4 py-2 transition-colors ${pkg.popular ? 'bg-cosmic-gold text-black' : 'text-gray-200 bg-white/10 group-hover:bg-white/20'}`}>
              {pkg.price}
            </div>
          </motion.div>
        ))}
      </div>

      <PaymentMethodModal
        isOpen={showMethodModal}
        onClose={handleCloseAll}
        onSelectMethod={handleSelectMethod}
        amountUSD={selectedPkg?.priceValue || 0}
      />

      <SolanaPayModal 
        isOpen={showSolanaModal}
        onClose={handleCloseAll}
        amountUSD={selectedPkg?.priceValue || 0}
        userId={userId}
      />
    </div>
  );
}
