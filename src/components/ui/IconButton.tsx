import React from 'react';
import clsx from 'clsx';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'glass' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isRounded?: boolean;
  children?: React.ReactNode;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export default function IconButton({
  children,
  variant = 'ghost',
  size = 'md',
  isRounded = true,
  className,
  disabled,
  ...props
}: IconButtonProps) {
  const baseClasses = "inline-flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-astral-dark active:scale-[0.92] flex-shrink-0";
  
  const variants = {
    primary: "bg-mystic-purple text-white hover:bg-mystic-purple/90 shadow-lg shadow-mystic-purple/20 focus:ring-mystic-purple/50",
    secondary: "bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm focus:ring-white/30",
    glass: "bg-white/5 backdrop-blur-sm border border-white/10 text-white hover:bg-white/10 focus:ring-white/20",
    ghost: "bg-transparent text-gray-300 hover:bg-white/5 hover:text-white focus:ring-white/20",
    danger: "bg-transparent text-red-400 hover:bg-red-500/10 focus:ring-red-500/30"
  };

  const sizes = {
    sm: "p-1.5",
    md: "p-2.5",
    lg: "p-3.5"
  };

  return (
    <button
      className={clsx(
        baseClasses,
        variants[variant],
        sizes[size],
        isRounded ? "rounded-full" : "rounded-xl",
        disabled && "opacity-50 cursor-not-allowed active:scale-100",
        className
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
