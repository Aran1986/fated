import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Compass, Sparkles, MessageCircle, User, MapPin } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  // Don't show nav on onboarding or inside direct chat
  const hiddenRoutes = ['/onboarding', '/chat'];
  if (hiddenRoutes.some(route => location.pathname.startsWith(route))) {
    return null;
  }

  const tabs = [
    { path: '/chart', icon: Sparkles, label: 'Cosmos' },
    { path: '/matches', icon: Compass, label: 'Discover' },
    { path: '/nearby', icon: MapPin, label: 'Nearby' },
    { path: '/messages', icon: MessageCircle, label: 'Chats' },
    { path: '/profile', icon: User, label: 'Profile' },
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
              className="relative flex flex-col items-center justify-center p-2 rounded-xl transition-colors"
            >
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
              <tab.icon className={`w-6 h-6 relative z-10 transition-colors ${isActive ? 'text-mystic-purple' : 'text-gray-500'}`} />
              <span className={`text-[10px] uppercase font-semibold mt-1 relative z-10 transition-colors ${isActive ? 'text-white' : 'text-gray-500'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
