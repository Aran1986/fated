import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Search } from 'lucide-react';
import ChatListRow from './ChatListRow';
import TextInput from '../ui/TextInput';
import { useLanguage } from '../../contexts/LanguageContext';

interface ChatPreview {
  id: string;
  name: string;
  avatarUrl: string;
  lastMessage: string;
  timestamp: string;
  unreadCount?: number;
  status: 'sent' | 'delivered' | 'read' | null;
  isTyping?: boolean;
}

export default function ChatListScreen() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [chats, setChats] = useState<ChatPreview[]>([]);

  useEffect(() => {
    // Generate some mock chat data based on the matches
    fetch('/api/matches').then(res => res.json()).then(data => {
      let history: string[] = [];
      try {
        const parsed = JSON.parse(localStorage.getItem('chatHistory') || '[]');
        if (Array.isArray(parsed)) history = parsed;
      } catch {}
      let historyMatches = (data.matches || []).filter((m: any) => history.includes(m.id));
      
      // If there's no history, just show a couple of mocks for UI demonstration
      if (historyMatches.length === 0 && (data.matches || []).length >= 2) {
        historyMatches = [data.matches[0], data.matches[1]];
      }

      const mockChats: ChatPreview[] = historyMatches.map((m: any, idx: number) => ({
        id: m.id,
        name: m.full_name,
        avatarUrl: m.profile_picture_url,
        lastMessage: idx === 0 ? "That sounds wonderful! I've been feeling that Pluto transit too." : "Are you looking for something casual or cosmic?",
        timestamp: idx === 0 ? t('time.justNow', 'Just now') : t('time.hoursAgo', '{hours}h ago').replace('{hours}', '2'),
        unreadCount: idx === 0 ? 2 : 0,
        status: idx === 0 ? null : 'read',
        isTyping: idx === 0
      }));
      setChats(mockChats);
    }).catch(() => setChats([]));
  }, []);

  const filteredChats = chats.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="flex flex-col min-h-screen bg-astral-dark px-4 pb-20 pt-16">
      <div className="flex items-center gap-3 mb-6 px-2 text-white">
        <MessageSquare className="w-6 h-6 text-mystic-purple" />
        <h1 className="font-display font-bold text-2xl tracking-tight">{t('chat.cosmicLinks', 'Cosmic Links')}</h1>
      </div>

      <div className="mb-6 relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-gray-500" />
        </div>
        <input
          type="text"
          placeholder={t('chat.search', "Search alignments...")}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-11 pr-4 text-white focus:outline-none focus:border-mystic-purple transition-all"
        />
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar space-y-2">
        <AnimatePresence>
          {filteredChats.map((chat, idx) => (
            <motion.div
              key={chat.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: idx * 0.05 }}
            >
              <ChatListRow
                {...chat}
                onClick={(id) => navigate(`/chat/${id}`)}
              />
            </motion.div>
          ))}
          {filteredChats.length === 0 && (
            <div className="text-center text-gray-500 mt-10">
              <p>{t('chat.noConnections', 'No starlit connections found.')}</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
