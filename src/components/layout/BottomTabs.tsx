import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Compass, Sparkles, MessageCircle, User, MapPin } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import Badge from '../ui/Badge';
import clsx from 'clsx';

export default function BottomTabs() {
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
    <div className="fixed bottom-0 inset-x-0 w-full max-w-md mx-auto bg-astral-dark/90 backdrop-blur-xl border-t border-white/5 pb-safe z-50">
      <div className="flex items-center justify-around p-3">
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.path;
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className="relative flex flex-col items-center justify-center p-2 rounded-xl transition-colors min-w-[64px]"
            >
              {tab.count && (
                <div className="absolute top-1 right-2 z-20 pointer-events-none">
                  <Badge variant="danger" size="sm" className="!px-1.5 !py-0 text-[10px] min-w-[18px]">
                    {tab.count}
                  </Badge>
                </div>
              )}
              <AnimatePresence>
                {isActive && (
                  <motion.div
                    layoutId="nav-pill"
                    className="absolute inset-0 bg-white/10 rounded-xl"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </AnimatePresence>
              <tab.icon className={clsx(
                "w-6 h-6 relative z-10 transition-colors",
                isActive ? "text-mystic-purple" : "text-gray-500"
              )} />
              <span className={clsx(
                "text-[10px] uppercase font-semibold mt-1 relative z-10 transition-colors",
                isActive ? "text-white" : "text-gray-500"
              )}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
