import React from 'react';
import clsx from 'clsx';
import TopHeader from './TopHeader';
import BottomTabs from './BottomTabs';

export interface MainLayoutProps {
  children: React.ReactNode;
  className?: string;
  showTopHeader?: boolean;
  showBottomTabs?: boolean;
}

export default function MainLayout({ 
  children, 
  className,
  showTopHeader = true,
  showBottomTabs = true
}: MainLayoutProps) {
  return (
    <div className={clsx(
      "max-w-md mx-auto min-h-screen bg-astral-dark relative overflow-hidden shadow-2xl shadow-mystic-purple/10",
      className
    )}>
      {/* Ambient background glows */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-mystic-purple/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-cosmic-gold/5 rounded-full blur-[120px] pointer-events-none" />
      
      {showTopHeader && <TopHeader />}

      {/* Main content container */}
      <div className={clsx(
        "relative z-10 w-full h-full min-h-screen overflow-y-auto custom-scrollbar",
        showTopHeader && "pt-16",
        showBottomTabs && "pb-[90px]" // Increased Space for BottomTabs + AdBanner
      )}>
        {children}
      </div>

      {showBottomTabs && <BottomTabs />}
    </div>
  );
}
