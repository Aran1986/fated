import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, MoreVertical } from 'lucide-react';
import clsx from 'clsx';
import Avatar from '../ui/Avatar';
import IconButton from '../ui/IconButton';
import { useLanguage } from '../../contexts/LanguageContext';

export interface ChatHeaderProps {
  name: string;
  age?: number | string;
  avatarUrl: string;
  status: string;
  onBack: () => void;
  onAvatarClick: () => void;
  onNameClick: () => void;
  onOptionsClick: () => void;
}

export default function ChatHeader({
  name,
  age,
  avatarUrl,
  status,
  onBack,
  onAvatarClick,
  onNameClick,
  onOptionsClick
}: ChatHeaderProps) {
  const { t } = useLanguage();

  return (
    <header className="flex items-center justify-between px-3 py-3 border-b border-white/5 bg-astral-dark/95 backdrop-blur-xl z-20 w-full max-w-md mx-auto pt-safe mt-16">
      <div className="flex items-center gap-3">
        <IconButton onClick={onBack} variant="ghost" className="-ml-2 text-gray-300">
          <ArrowLeft className="w-5 h-5" />
        </IconButton>
        
        <div className="cursor-pointer" onClick={onAvatarClick}>
          <Avatar src={avatarUrl} alt={name} size="md" hasStatus />
        </div>
        
        <div className="flex flex-col cursor-pointer pl-1" onClick={onNameClick}>
          <h2 className="font-display font-semibold text-[15px] hover:text-mystic-purple transition-colors leading-tight">
            {name}{age ? `, ${age}` : ''}
          </h2>
          <AnimatePresence mode="wait">
            <motion.span 
              key={status}
              initial={{ opacity: 0, y: 2 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -2 }}
              className={clsx(
                "text-xs transition-colors block leading-tight mt-0.5", 
                status === 'typing...' ? 'text-mystic-purple animate-pulse font-medium' : 'text-gray-500'
              )}
            >
              {status === 'typing...' ? t('chat.typing', 'typing...') : status === 'online' ? t('chat.online', 'Online') : status === 'Online' ? t('chat.online', 'Online') : status}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
      
      <IconButton onClick={onOptionsClick} variant="ghost" className="text-gray-400">
        <MoreVertical className="w-5 h-5" />
      </IconButton>
    </header>
  );
}
