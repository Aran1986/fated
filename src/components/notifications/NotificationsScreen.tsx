import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Check, Trash2, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import clsx from 'clsx';
import Badge from '../ui/Badge';

interface Notification {
  id: string;
  title: string;
  body: string;
  type: string;
  read: boolean;
  timestamp: string;
}

export default function NotificationsScreen() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      const userId = localStorage.getItem('astralUserId') || 'mock-user-id';
      try {
        const res = await fetch(`/api/notifications?userId=${userId}`);
        const data = await res.json();
        if (data.notifications) {
          // Sort by timestamp descending
          setNotifications(data.notifications.sort((a: Notification, b: Notification) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
        }
      } catch (err) {
        console.error('Failed to fetch notifications', err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const markAsRead = async (notificationId: string) => {
    // Optimistic update
    setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, read: true } : n));
    
    const userId = localStorage.getItem('astralUserId') || 'mock-user-id';
    try {
      await fetch('/api/notifications/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, notificationId })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    const userId = localStorage.getItem('astralUserId') || 'mock-user-id';
    try {
      await fetch('/api/notifications/read-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="flex flex-col h-full bg-astral-dark relative">
      <header className="flex items-center justify-between px-4 py-4 border-b border-white/5 bg-astral-dark/95 backdrop-blur-xl z-20 sticky top-0" style={{ direction: 'ltr' }}>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate(-1)} 
            className="p-2 -ml-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <h1 className="font-display font-medium text-white">{t('settings.notifications', 'Notifications')}</h1>
            {unreadCount > 0 && (
              <Badge variant="primary" size="sm" className="!px-2 !py-0.5">{unreadCount}</Badge>
            )}
          </div>
        </div>
        
        {unreadCount > 0 && (
          <button 
            onClick={markAllAsRead}
            className="text-xs text-mystic-purple hover:text-white transition-colors uppercase tracking-wider font-semibold flex items-center gap-1"
          >
            <Check className="w-4 h-4" />
            {t('notif.markAllRead', 'Mark All Read')}
          </button>
        )}
      </header>

      <main className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        {loading ? (
          <div className="flex items-center justify-center py-10">
             <div className="w-6 h-6 border-2 border-mystic-purple border-t-transparent rounded-full animate-spin" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
            <Bell className="w-12 h-12 mb-4 text-gray-500" />
            <p className="text-gray-400">{t('notif.empty', 'No notifications yet.')}</p>
          </div>
        ) : (
          <div className="space-y-3 pb-24">
            <AnimatePresence>
              {notifications.map(notif => (
                <motion.div
                  key={notif.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={() => { if (!notif.read) markAsRead(notif.id); }}
                  className={clsx(
                    "p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden",
                    notif.read 
                      ? "bg-white/5 border-white/5" 
                      : "bg-mystic-purple/10 border-mystic-purple/30 shadow-[0_0_15px_rgba(157,78,221,0.1)]"
                  )}
                >
                  {!notif.read && (
                    <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-mystic-purple animate-pulse" />
                  )}
                  <h3 className={clsx(
                    "font-display font-medium text-sm mb-1 pr-6",
                    notif.read ? "text-gray-300" : "text-white"
                  )}>
                    {notif.title}
                  </h3>
                  <p className={clsx(
                    "text-xs leading-relaxed",
                    notif.read ? "text-gray-500" : "text-gray-300"
                  )}>
                    {notif.body}
                  </p>
                  <p className="text-[10px] text-gray-500 mt-2 uppercase tracking-wider">
                    {new Date(notif.timestamp).toLocaleDateString()}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}
