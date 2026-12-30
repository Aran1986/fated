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
  const [stardust, setStardust] = useState(150);
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    let inFlight = false;
    let nextAllowedAt = 0;
    let backoffMs = 15000;

    const fetchBalance = async (force = false) => {
      if (!isMounted || inFlight) return;
      if (!force && (document.hidden || Date.now() < nextAllowedAt)) return;

      inFlight = true;
      const userId = localStorage.getItem('astralUserId') || 'guest_user';
      try {
        const res = await fetch(`/api/tokens/balance`, { headers: { 'x-user-id': userId } });
        if (res.ok) {
          const data = await res.json();
          if (isMounted && typeof data.balance === 'number') {
            setStardust(data.balance);
          }
          backoffMs = 15000;
          nextAllowedAt = 0;
        } else {
          nextAllowedAt = Date.now() + backoffMs;
          backoffMs = Math.min(backoffMs * 2, 120000);
        }
      } catch {
        nextAllowedAt = Date.now() + backoffMs;
        backoffMs = Math.min(backoffMs * 2, 120000);
      } finally {
        inFlight = false;
      }
    };

    fetchBalance(true);
    const intervalId = setInterval(() => fetchBalance(false), 15000);
    const handleUpdate = () => fetchBalance(true);
    const handleVisibility = () => {
      if (!document.hidden) fetchBalance(false);
    };

    window.addEventListener('stardust-update', handleUpdate);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      isMounted = false;
      clearInterval(intervalId);
      window.removeEventListener('stardust-update', handleUpdate);
      document.removeEventListener('visibilitychange', handleVisibility);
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

