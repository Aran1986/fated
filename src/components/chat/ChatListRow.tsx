import React from 'react';
import { motion } from 'motion/react';
import { Badge as BadgeIcon, Check, CheckCheck } from 'lucide-react';
import Avatar from '../ui/Avatar';
import { useLanguage } from '../../contexts/LanguageContext';

export interface ChatListRowProps {
  id: string;
  name: string;
  avatarUrl: string;
  lastMessage: string;
  timestamp: string;
  unreadCount?: number;
  status: 'sent' | 'delivered' | 'read' | null;
  isTyping?: boolean;
  onClick: (id: string) => void;
}

export default function ChatListRow({
  id,
  name,
  avatarUrl,
  lastMessage,
  timestamp,
  unreadCount = 0,
  status,
  isTyping,
  onClick
}: ChatListRowProps) {
  const { t } = useLanguage();

  return (
    <motion.div
      onClick={() => onClick(id)}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="flex items-center gap-4 p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl cursor-pointer transition-colors"
    >
      <div className="relative">
        <Avatar src={avatarUrl} alt={name} size="md" hasStatus />
        {unreadCount > 0 && (
          <div className="absolute -top-1 -right-1 bg-mystic-purple text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#1a1a24]">
            {unreadCount}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-baseline mb-1">
          <h3 className="font-display font-medium text-white truncate pr-2">{name}</h3>
          <span className="text-[10px] text-gray-500 font-medium shrink-0">{timestamp}</span>
        </div>
        
        <div className="flex items-center gap-1.5 text-sm">
          {status === 'sent' && <Check className="w-3.5 h-3.5 text-gray-400" />}
          {status === 'delivered' && <CheckCheck className="w-3.5 h-3.5 text-gray-400" />}
          {status === 'read' && <CheckCheck className="w-3.5 h-3.5 text-mystic-purple" />}
          
          <p className={`truncate ${unreadCount > 0 ? 'text-white font-medium' : 'text-gray-400'}`}>
            {isTyping ? <span className="text-mystic-purple animate-pulse">{t('chat.typing', 'Typing...')}</span> : lastMessage}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
