import React from 'react';
import clsx from 'clsx';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'glass';
  size?: 'sm' | 'md';
  className?: string;
}

export default function Badge({ children, variant = 'default', size = 'sm', className }: BadgeProps) {
  const baseClasses = "inline-flex items-center justify-center font-medium rounded-full";
  
  const variants = {
    default: "bg-white/10 text-gray-200 border border-white/5",
    primary: "bg-mystic-purple/20 text-mystic-purple border border-mystic-purple/30",
    success: "bg-green-500/20 text-green-400 border border-green-500/30",
    warning: "bg-amber-500/20 text-amber-400 border border-amber-500/30",
    danger: "bg-red-500/20 text-red-400 border border-red-500/30",
    glass: "bg-white/5 backdrop-blur-sm border border-white/10 text-gray-200 shadow-sm"
  };

  const sizes = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-1 text-sm"
  };

  return (
    <span className={clsx(baseClasses, variants[variant], sizes[size], className)}>
      {children}
    </span>
  );
}
