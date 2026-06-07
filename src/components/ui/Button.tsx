import React from 'react';
import clsx from 'clsx';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'glass' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  leftIcon,
  rightIcon,
  className,
  disabled,
  ...props
}: ButtonProps) {
  const baseClasses = "inline-flex items-center justify-center font-semibold rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-astral-dark active:scale-[0.98]";
  
  const variants = {
    primary: "bg-gradient-to-r from-mystic-purple to-sunset-orange text-white hover:opacity-90 shadow-lg shadow-mystic-purple/20 focus:ring-mystic-purple/50",
    secondary: "bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm focus:ring-white/30",
    glass: "bg-white/5 backdrop-blur-sm border border-white/10 text-white hover:bg-white/10 focus:ring-white/20",
    outline: "border border-mystic-purple text-mystic-purple hover:bg-mystic-purple/10 focus:ring-mystic-purple/50",
    danger: "bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30 focus:ring-red-500/50"
  };

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-2.5 text-[15px]",
    lg: "px-8 py-3.5 text-base"
  };

  return (
    <button
      className={clsx(
        baseClasses,
        variants[variant],
        sizes[size],
        fullWidth && "w-full",
        disabled && "opacity-50 cursor-not-allowed active:scale-100",
        className
      )}
      disabled={disabled}
      {...props}
    >
      {leftIcon && <span className="mr-2 flex-shrink-0">{leftIcon}</span>}
      <span className="truncate">{children}</span>
      {rightIcon && <span className="ml-2 flex-shrink-0">{rightIcon}</span>}
    </button>
  );
}
