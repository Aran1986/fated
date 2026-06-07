import React from 'react';
import clsx from 'clsx';

export interface AvatarProps {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  hasStatus?: boolean;
  statusColor?: string;
}

export default function Avatar({ 
  src, 
  alt = "", 
  size = 'md', 
  className,
  hasStatus = false,
  statusColor = 'bg-green-500'
}: AvatarProps) {
  const sizeClasses = {
    'sm': 'w-8 h-8',
    'md': 'w-10 h-10',
    'lg': 'w-12 h-12',
    'xl': 'w-16 h-16'
  };

  const statusSizeClasses = {
    'sm': 'w-2 h-2',
    'md': 'w-2.5 h-2.5',
    'lg': 'w-3 h-3',
    'xl': 'w-3.5 h-3.5'
  };

  return (
    <div className={clsx("relative inline-block", className)}>
      <img 
        src={src || "https://ui-avatars.com/api/?name=" + encodeURIComponent(alt || 'User')} 
        alt={alt}
        className={clsx(
          "rounded-full object-cover border border-white/10",
          sizeClasses[size]
        )}
      />
      {hasStatus && (
        <span 
          className={clsx(
            "absolute bottom-0 right-0 rounded-full border-2 border-astral-dark",
            statusColor,
            statusSizeClasses[size]
          )}
        />
      )}
    </div>
  );
}
