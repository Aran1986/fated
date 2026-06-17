import React, { useState, useEffect } from 'react';
import { Flame, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import Modal from './Modal';
import Button from './Button';
import Badge from './Badge';
import { useLanguage } from '../../contexts/LanguageContext';

export interface StardustBalanceProps {
  className?: string;
}

export default function StardustBalance({ className }: StardustBalanceProps) {
  const [stardust, setStardust] = useState(100);
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBalance = async () => {
       const userId = localStorage.getItem('astralUserId');
       if (!userId) return;
       try {
          const res = await fetch(`/api/tokens/balance`, { headers: {'x-user-id': userId} });
          if (res.ok) {
             const data = await res.json();
             setStardust(data.balance);
          }
       } catch {}
    };

    fetchBalance();
    const intervalId = setInterval(fetchBalance, 3000);
    const handleUpdate = () => fetchBalance();

    window.addEventListener('stardust-update', handleUpdate);
    return () => {
      clearInterval(intervalId);
      window.removeEventListener('stardust-update', handleUpdate);
    };
  }, []);

  return (
    <>
      <button 
        onClick={() => navigate('/wallet')}
        className={clsx(
          "flex items-center gap-1.5 bg-white/5 hover:bg-white/10 transition-colors border border-cosmic-gold/20 px-3 py-1.5 rounded-full",
          className
        )}
      >
        <Flame className="w-4 h-4 text-cosmic-gold" />
        <span className="font-bold text-cosmic-gold text-sm">{stardust}</span>
        <div className="w-4 h-4 bg-cosmic-gold rounded-full flex items-center justify-center ml-1">
          <Plus className="w-3 h-3 text-astral-dark" />
        </div>
      </button>
    </>
  );
}

