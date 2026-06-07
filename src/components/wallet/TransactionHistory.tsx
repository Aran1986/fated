import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, ArrowDownLeft, Sparkles } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export interface Transaction {
  id: string;
  type: 'purchase' | 'spend';
  amount: number;
  description: string;
  date: string;
}

const history: Transaction[] = [
  { id: '1', type: 'spend', amount: 10, description: 'Synastry Connection', date: 'Today, 14:32' },
  { id: '2', type: 'spend', amount: 5, description: 'Super Match Boost', date: 'Yesterday, 09:12' },
  { id: '3', type: 'purchase', amount: 550, description: 'Stardust Package (500 + 50)', date: 'Oct 12, 18:45' },
];

export default function TransactionHistory() {
  const { t } = useLanguage();

  return (
    <div className="bg-[#1a1a24] border border-white/5 p-5 rounded-2xl">
      <h3 className="font-semibold text-gray-300 uppercase tracking-widest text-xs mb-4">
        {t('wallet.history', 'Cosmic Ledger')}
      </h3>
      <div className="space-y-3">
        {history.map((tx, idx) => (
          <motion.div 
            key={tx.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="flex items-center justify-between p-3 border border-white/5 rounded-xl hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${tx.type === 'purchase' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                {tx.type === 'purchase' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-gray-200">{tx.description}</span>
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">{tx.date}</span>
              </div>
            </div>
            <div className={`text-sm font-bold flex items-center gap-1 shrink-0 ${tx.type === 'purchase' ? 'text-green-400' : 'text-gray-300'}`}>
              {tx.type === 'purchase' ? '+' : '-'}{tx.amount}
              <Sparkles className={`w-3 h-3 ${tx.type === 'purchase' ? 'text-green-400' : 'text-cosmic-gold'} opacity-70`} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
