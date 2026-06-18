import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, CreditCard, Bitcoin, Wallet } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface PaymentMethodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMethod: (method: 'paypal' | 'nowpayments' | 'solana') => void;
  amountUSD: number;
}

export default function PaymentMethodModal({ isOpen, onClose, onSelectMethod, amountUSD }: PaymentMethodModalProps) {
  const { t } = useLanguage();

  return (
    <AnimatePresence>
      {isOpen && (
        <React.Fragment>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-[#1a1a24] border border-white/10 rounded-3xl overflow-hidden z-50 p-6 flex flex-col"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-display font-bold text-xl text-white mb-1">Select Payment</h3>
            <p className="text-sm text-gray-400 mb-6">Choose how to pay ${amountUSD.toFixed(2)}.</p>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => onSelectMethod('paypal')}
                className="flex items-center gap-4 p-4 rounded-xl border border-white/5 hover:border-blue-500/50 hover:bg-blue-500/10 transition-colors text-left group"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-gray-200 group-hover:text-white">PayPal</div>
                  <div className="text-xs text-gray-500">Credit card or PayPal balance</div>
                </div>
              </button>

              <button
                onClick={() => onSelectMethod('nowpayments')}
                className="flex items-center gap-4 p-4 rounded-xl border border-white/5 hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-colors text-left group"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Bitcoin className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-gray-200 group-hover:text-white">Crypto via NOWPayments</div>
                  <div className="text-xs text-gray-500">Pay with BTC, ETH, and more</div>
                </div>
              </button>

              <button
                onClick={() => onSelectMethod('solana')}
                className="flex items-center gap-4 p-4 rounded-xl border border-white/5 hover:border-purple-500/50 hover:bg-purple-500/10 transition-colors text-left group"
              >
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-gray-200 group-hover:text-white">Direct Blockchain (Solana Network)</div>
                  <div className="text-xs text-gray-500">Pay directly with Phantom/Solflare</div>
                </div>
              </button>
            </div>
          </motion.div>
        </React.Fragment>
      )}
    </AnimatePresence>
  );
}
