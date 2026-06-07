import React from 'react';
import { motion } from 'motion/react';
import clsx from 'clsx';
import { Star } from 'lucide-react';

export interface CompatibilityRingProps {
  percentage: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function CompatibilityRing({ percentage, size = 'md', className }: CompatibilityRingProps) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-20 h-20',
    lg: 'w-32 h-32'
  };

  const textClasses = {
    sm: 'text-xs',
    md: 'text-base',
    lg: 'text-2xl'
  };

  const iconClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-5 h-5'
  };

  return (
    <div className={clsx('relative inline-flex items-center justify-center', sizeClasses[size], className)}>
      <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 100 100">
        <circle
          className="text-white/10 stroke-current"
          strokeWidth="8"
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
        />
        <motion.circle
          className="text-cosmic-gold stroke-current"
          strokeWidth="8"
          strokeLinecap="round"
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          style={{ strokeDasharray: circumference }}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-cosmic-gold drop-shadow-md">
        <span className={clsx('font-display font-bold', textClasses[size])}>{percentage}%</span>
        <Star className={clsx('fill-cosmic-gold mt-0.5', iconClasses[size])} />
      </div>
    </div>
  );
}
