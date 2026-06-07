import React from 'react';
import clsx from 'clsx';
import { useLanguage } from '../../contexts/LanguageContext';

export interface ZodiacChipProps {
  sign: string;
  type: 'sun' | 'moon' | 'rising';
  className?: string;
}

export default function ZodiacChip({ sign, type, className }: ZodiacChipProps) {
  const { t } = useLanguage();
  
  if (!sign) return null;
  
  const translatedSign = t(`zodiac.${sign.toLowerCase()}`, sign);
  
  const icons = {
    sun: '☀️',
    moon: '🌙',
    rising: '✨'
  };

  return (
    <span className={clsx(
      "inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm border border-white/5 px-2.5 py-1.5 rounded-lg text-xs text-gray-200 shadow-sm",
      className
    )}>
      <span>{icons[type]}</span>
      <span>{translatedSign}</span>
    </span>
  );
}
