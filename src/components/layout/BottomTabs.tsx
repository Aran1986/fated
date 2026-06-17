import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Compass, Sparkles, MessageCircle, User, MapPin } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import Badge from '../ui/Badge';
import clsx from 'clsx';
import AdBanner from './AdBanner';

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
    <div className="fixed bottom-0 inset-x-0 w-full max-w-md mx-auto z-50">
      <div className="bg-astral-dark/95 backdrop-blur-xl border-t border-white/5">
        <div className="flex items-center justify-around py-1.5 px-2">
          {tabs.map((tab) => {
            const isActive = location.pathname === tab.path;
            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className="relative flex flex-col items-center justify-center p-1.5 rounded-xl transition-colors min-w-[60px]"
              >
                {tab.count && (
                  <div className="absolute top-0 right-1 z-20 pointer-events-none">
                    <Badge variant="danger" size="sm" className="!px-1 !py-0 text-[9px] min-w-[16px]">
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
                  "w-5 h-5 mb-0.5 relative z-10 transition-colors",
                  isActive ? "text-mystic-purple" : "text-gray-500"
                )} />
                <span className={clsx(
                  "text-[9px] uppercase font-semibold relative z-10 transition-colors",
                  isActive ? "text-white" : "text-gray-500"
                )}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <AdBanner />
    </div>
  );
}
