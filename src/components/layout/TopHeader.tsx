import React, { useState, useEffect } from 'react';
import { Sparkles, Bell } from 'lucide-react';
import StardustBalance from '../ui/StardustBalance';
import LanguageDropdown from '../ui/LanguageDropdown';
import { useNavigate } from 'react-router-dom';

export default function TopHeader() {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchNotifs = async () => {
      const userId = localStorage.getItem('astralUserId') || 'mock-user-id';
      try {
        const res = await fetch(`/api/notifications?userId=${userId}`);
        const data = await res.json();
        if (data.notifications) {
          setUnreadCount(data.notifications.filter((n: any) => !n.read).length);
        }
      } catch (err) {
        // fail silently
      }
    };
    fetchNotifs();
  }, []);

  return (
    <div className="fixed top-0 inset-x-0 h-16 z-50 bg-[#1a1a24]/80 backdrop-blur-md border-b border-white/5 grid grid-cols-3 items-center px-4 max-w-md mx-auto" style={{ direction: 'ltr' }}>
      <div className="flex items-center justify-start gap-3">
        <button onClick={() => navigate('/notifications')} className="relative p-2 text-gray-400 hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-mystic-purple rounded-full animate-pulse" />
          )}
        </button>
        <LanguageDropdown />
      </div>

      <div className="flex items-center justify-center gap-2 relative z-10 pointer-events-none">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-mystic-purple to-cosmic-gold flex items-center justify-center shrink-0 shadow-lg shadow-mystic-purple/20">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 tracking-wider">
          ASTRAL
        </span>
      </div>
      
      <div className="flex items-center justify-end">
        <StardustBalance />
      </div>
    </div>
  );
}
