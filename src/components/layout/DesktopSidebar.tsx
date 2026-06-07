import React from 'react';
import { motion } from 'motion/react';
import { Compass, Sparkles, MessageCircle, User, MapPin } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import Badge from '../ui/Badge';
import clsx from 'clsx';

export interface DesktopSidebarProps {
  className?: string;
}

export default function DesktopSidebar({ className }: DesktopSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const tabs = [
    { path: '/chart', icon: Sparkles, label: t('nav.chart', 'Cosmos') },
    { path: '/matches', icon: Compass, label: t('nav.discover', 'Discover') },
    { path: '/nearby', icon: MapPin, label: t('nav.nearby', 'Nearby') },
    { path: '/messages', icon: MessageCircle, label: t('nav.chat', 'Chats'), count: 3 },
    { path: '/profile', icon: User, label: t('nav.profile', 'Profile') },
  ];

  return (
    <div className={clsx(
      "hidden md:flex flex-col w-64 bg-[#1a1a24]/90 backdrop-blur-xl border-r border-white/5 h-screen fixed left-0 top-0 z-40 p-4",
      className
    )}>
      <div className="flex items-center gap-3 mb-10 px-4 py-2 mt-4 cursor-pointer" onClick={() => navigate('/chart')}>
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-mystic-purple to-cosmic-gold flex items-center justify-center shrink-0 shadow-lg shadow-mystic-purple/20">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 tracking-wider">
          ASTRAL
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.path;
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={clsx(
                "relative flex items-center gap-4 px-4 py-3 rounded-xl transition-colors w-full text-left",
                isActive ? "bg-white/10" : "hover:bg-white/5"
              )}
            >
              <tab.icon className={clsx(
                "w-5 h-5 relative z-10 transition-colors",
                isActive ? "text-mystic-purple" : "text-gray-500"
              )} />
              <span className={clsx(
                "text-sm font-semibold relative z-10 transition-colors",
                isActive ? "text-white" : "text-gray-500"
              )}>
                {tab.label}
              </span>
              {tab.count && (
                <div className="absolute right-4 z-20 pointer-events-none">
                  <Badge variant="danger" size="sm" className="!px-1.5 !py-0 text-[10px] min-w-[18px]">
                    {tab.count}
                  </Badge>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
