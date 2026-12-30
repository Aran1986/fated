import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, Loader2, Coins, Info, ExternalLink } from 'lucide-react';
import PaymentMethodModal from '../wallet/PaymentMethodModal';
import SolanaPayModal from '../wallet/SolanaPayModal';

interface StoreProduct {
  id: string;
  amount: number;
  bonus: number;
  priceValue: number;
  priceLabel: string;
  title: string;
  description: string;
  popular: boolean;
  tokenType: string;
}

interface StoreModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const formatNumber = (num: number) => new Intl.NumberFormat().format(num);

export default function StoreModal({ isOpen, onClose }: StoreModalProps) {
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPkg, setSelectedPkg] = useState<StoreProduct | null>(null);
  const [showMethodModal, setShowMethodModal] = useState(false);
  const [showSolanaModal, setShowSolanaModal] = useState(false);
  const [utilityModalType, setUtilityModalType] = useState<'ARP_CASH' | 'ARP_GOLD' | null>(null);
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null);

  const userId = localStorage.getItem('astralUserId') || 'guest_user';

  useEffect(() => {
    if (isOpen && products.length === 0) {
      setLoading(true);
      fetch('/api/store/products')
        .then(res => res.json())
        .then(data => {
          if (data.products) setProducts(data.products);
        })
        .catch(err => console.error("Store error:", err))
        .finally(() => setLoading(false));
    }
  }, [isOpen, products.length]);

  const handleBuy = (pkg: StoreProduct) => {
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

  const renderTitle = (title: string, tokenType: string) => {
    if (title.includes("ARP Cash")) {
      const parts = title.split("ARP Cash");
      return (
        <span>
          {parts[0]}
          <button 
            onClick={(e) => { e.stopPropagation(); setUtilityModalType('ARP_CASH'); }}
            className="text-emerald-400 hover:text-emerald-300 font-black drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all underline decoration-emerald-500/50 underline-offset-4"
          >
            ARP Cash
          </button>
          {parts[1]}
        </span>
      );
    }
    if (title.includes("ARPG") || title.includes("ARP Gold")) {
      const separator = title.includes("ARP Gold") ? "ARP Gold" : "ARPG";
      const parts = title.split(separator);
      return (
        <span>
          {parts[0]}
          <button 
            onClick={(e) => { e.stopPropagation(); setUtilityModalType('ARP_GOLD'); }}
            className="text-yellow-400 hover:text-yellow-300 font-black drop-shadow-[0_0_8px_rgba(250,204,21,0.8)] transition-all underline decoration-yellow-500/50 underline-offset-4"
          >
            {separator}
          </button>
          {parts[1]}
        </span>
      );
    }
    return title;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <React.Fragment>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full sm:w-96 bg-[#12121a] border-l border-white/10 z-[60] flex flex-col shadow-2xl"
          >
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-mystic-purple to-cosmic-gold flex items-center justify-center">
                   <Coins className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-xl text-white">Ecosystem Store</h2>
                  <p className="text-xs text-gray-400">Acquire core tokens</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {paymentNotice && (
                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs text-center">
                  {paymentNotice}
                </div>
              )}
              {loading ? (
                <div className="flex justify-center items-center h-32 text-cosmic-gold">
                  <Loader2 className="w-8 h-8 animate-spin" />
                </div>
              ) : (
                products.map((pkg, i) => (
                  <motion.div
                    key={pkg.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`relative p-5 rounded-3xl border bg-[#1a1a24] flex flex-col gap-4 ${
                      pkg.popular 
                        ? 'border-cosmic-gold shadow-[0_0_20px_rgba(255,215,0,0.1)]' 
                        : 'border-white/10 hover:border-white/20'
                    } transition-colors group`}
                  >
                    {pkg.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-cosmic-gold to-yellow-400 text-black text-[10px] uppercase font-black tracking-widest rounded-full shadow-lg">
                        Best Value
                      </div>
                    )}
                    
                    <div className="text-center mt-2">
                       <h3 className="text-gray-200 text-sm mb-1">{renderTitle(pkg.title, pkg.tokenType)}</h3>
                       <div className="font-display font-black text-3xl text-white flex items-center justify-center gap-2">
                         {formatNumber(pkg.amount)} 
                         {pkg.bonus > 0 && <span className="text-sm text-green-400 align-top uppercase tracking-wider">+{formatNumber(pkg.bonus)}</span>}
                       </div>
                       <p className="text-xs text-gray-400 mt-2 font-serif px-2">{pkg.description}</p>
                    </div>

                    <button
                      onClick={() => handleBuy(pkg)}
                      className={`w-full py-3 rounded-xl font-bold uppercase tracking-widest text-sm transition-all shadow-lg ${
                        pkg.popular 
                          ? 'bg-cosmic-gold text-black hover:bg-yellow-400 hover:scale-[1.02]' 
                          : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      Buy Now {pkg.priceLabel}
                    </button>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>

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

          <AnimatePresence>
            {utilityModalType && (
              <React.Fragment>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setUtilityModalType(null)}
                  className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70]"
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-[#1a1a24] border border-white/10 rounded-3xl overflow-hidden z-[70] p-6 shadow-2xl"
                >
                  <button
                    onClick={() => setUtilityModalType(null)}
                    className="absolute top-4 right-4 text-gray-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${utilityModalType === 'ARP_CASH' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                      <Info className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-bold text-xl text-white">
                      {utilityModalType === 'ARP_CASH' ? 'ARP Cash Utility' : 'ARPG Utility'}
                    </h3>
                  </div>

                  <div className="space-y-4 mb-6">
                    {utilityModalType === 'ARP_CASH' ? (
                      <>
                        <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                          <h4 className="text-emerald-400 font-bold text-sm mb-1">2X App Credit Reward</h4>
                          <p className="text-gray-400 text-xs leading-relaxed">Recharging account flames via aUSD grants 100% more credits/utility than standard Tether (USDT).</p>
                        </div>
                        <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                          <h4 className="text-emerald-400 font-bold text-sm mb-1">Ecosystem Margin Discount</h4>
                          <p className="text-gray-400 text-xs leading-relaxed">Enforces a flat 3% extra discount across all network items and services, deducted directly from our platform margin.</p>
                        </div>
                        <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                          <h4 className="text-emerald-400 font-bold text-sm mb-1">Native Yield</h4>
                          <p className="text-gray-400 text-xs leading-relaxed">Can be locked in the network protocol to automatically Stake & Mine ARPG (Gold).</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                          <h4 className="text-yellow-400 font-bold text-sm mb-1">Sovereign Infrastructure Asset</h4>
                          <p className="text-gray-400 text-xs leading-relaxed">The finite governance token powering the decentralized ARPAPED ecosystem.</p>
                        </div>
                        <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                          <h4 className="text-yellow-400 font-bold text-sm mb-1">Asymmetric Growth Potential</h4>
                          <p className="text-gray-400 text-xs leading-relaxed">Holds mathematical upside tied directly to global ecosystem integration.</p>
                        </div>
                        <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                          <h4 className="text-yellow-400 font-bold text-sm mb-1">Deflationary Architecture</h4>
                          <p className="text-gray-400 text-xs leading-relaxed">Features automatic burn protocols driven by transaction fees and staking cycles.</p>
                        </div>
                      </>
                    )}
                  </div>

                  <a 
                    href="https://www.arpaped.io"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-3 rounded-xl font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2 transition-all ${
                      utilityModalType === 'ARP_CASH' 
                        ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30' 
                        : 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30'
                    }`}
                  >
                    Learn More on ARPAPED.io <ExternalLink className="w-4 h-4" />
                  </a>
                </motion.div>
              </React.Fragment>
            )}
          </AnimatePresence>
        </React.Fragment>
      )}
    </AnimatePresence>
  );
}
