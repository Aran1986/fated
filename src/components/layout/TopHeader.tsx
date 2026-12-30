import React, { useState, useEffect } from 'react';
import { Sparkles, Bell, ShoppingCart } from 'lucide-react';
import StardustBalance from '../ui/StardustBalance';
import LanguageDropdown from '../ui/LanguageDropdown';
import { useNavigate } from 'react-router-dom';
import StoreModal from '../store/StoreModal';

export default function TopHeader() {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isStoreOpen, setIsStoreOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchNotifs = async () => {
      const userId = localStorage.getItem('astralUserId') || 'guest_user';
      try {
        const res = await fetch(`/api/notifications?userId=${encodeURIComponent(userId)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (isMounted && data.notifications) {
          setUnreadCount(data.notifications.filter((n: any) => !n.read).length);
        }
      } catch {
        // fail silently
      }
    };
    fetchNotifs();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      <div className="fixed top-0 inset-x-0 h-16 z-40 bg-[#1a1a24]/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-4 max-w-md mx-auto" style={{ direction: 'ltr' }}>
        
        {/* Left: Language & Bell */}
        <div className="flex items-center gap-3 w-1/3">
          <LanguageDropdown />
          <button onClick={() => navigate('/notifications')} className="relative p-2 text-gray-400 hover:text-white transition-colors">
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-mystic-purple rounded-full animate-pulse" />
            )}
          </button>
        </div>

        {/* Center: Logo */}
        <div className="flex items-center justify-center gap-2 pointer-events-none w-1/3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-mystic-purple to-cosmic-gold flex items-center justify-center shrink-0 shadow-lg shadow-mystic-purple/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 tracking-wider">
            ASTRAL
          </span>
        </div>
        
        {/* Right: Store & Balance */}
        <div className="flex items-center justify-end gap-3 w-1/3">
          <button 
            onClick={() => setIsStoreOpen(true)}
            className="p-2 text-gray-400 hover:text-white transition-colors hover:bg-white/5 rounded-full"
          >
            <ShoppingCart className="w-5 h-5" />
          </button>
          <StardustBalance />
        </div>
      </div>

      <StoreModal isOpen={isStoreOpen} onClose={() => setIsStoreOpen(false)} />
    </>
  );
}
