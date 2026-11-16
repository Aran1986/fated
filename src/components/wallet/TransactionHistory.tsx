import React, { useEffect, useState } from 'react';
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

export default function TransactionHistory() {
  const { t, locale } = useLanguage();
  const [history, setHistory] = useState<Transaction[]>([]);

  useEffect(() => {
    const fetchLedger = async () => {
      const userId = localStorage.getItem('astralUserId') || 'guest_user';
      try {
        const res = await fetch('/api/tokens/ledger', { headers: { 'x-user-id': userId } });
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.ledger)) {
          const mapped: Transaction[] = data.ledger.map((tx: any) => ({
            id: tx.id,
            type: tx.amount >= 0 ? 'purchase' : 'spend',
            amount: Math.abs(tx.amount),
            description: tx.reason,
            date: new Date(tx.createdAt).toLocaleString(locale.startsWith('fa') ? 'fa-IR' : 'en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }),
          }));
          setHistory(mapped);
        }
      } catch {}
    };
    fetchLedger();
    window.addEventListener('stardust-update', fetchLedger);
    return () => window.removeEventListener('stardust-update', fetchLedger);
  }, [locale]);

  return (
    <div className="bg-[#1a1a24] border border-white/5 p-5 rounded-2xl">
      <h3 className="font-semibold text-gray-300 uppercase tracking-widest text-xs mb-4">
        {t('wallet.history', 'Cosmic Ledger')}
      </h3>
      {history.length === 0 ? (
        <p className="text-xs text-gray-500 text-center py-4">
          {locale.startsWith('fa') ? 'هنوز تراکنشی ثبت نشده است.' : 'No transactions recorded yet.'}
        </p>
      ) : (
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
      )}
    </div>
  );
}
