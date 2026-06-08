import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { motion } from 'motion/react';
import clsx from 'clsx';
import { format } from 'date-fns';
import TextMessageView from './TextMessageView';
import VoiceNotePlayer from './VoiceNotePlayer';
import ImageMessageView from './ImageMessageView';
import TarotShareView from './TarotShareView';

export interface MessageData {
  id: string;
  sender: string;
  text?: string;
  timestamp: string;
  hasVoiceNote?: true;
  voiceDuration?: string;
  imageUrl?: string;
  tarotCard?: { name: string; image?: string; meaning: string; };
  liked?: boolean;
  replyTo?: string;
}

export interface MessageBubbleProps {
  key?: React.Key;
  msg: MessageData;
  isMe: boolean;
  isSelected?: boolean;
  onSelect: (id: string) => void;
  onLike: (id: string) => void;
  onReply: (msg: MessageData) => void;
  onDelete: (id: string) => void;
}

export default function MessageBubble({
  msg,
  isMe,
  isSelected,
  onSelect,
  onLike,
  onReply,
  onDelete
}: MessageBubbleProps) {
  const { t } = useLanguage();
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10, scale: 0.95 }} 
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={clsx("flex flex-col max-w-[80%] relative", isMe ? "ml-auto items-end" : "mr-auto items-start")}
    >
      {isSelected && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className={clsx("absolute -top-12 flex gap-1.5 bg-[#1a1a24] border border-white/10 p-1.5 rounded-xl shadow-2xl z-20", isMe ? "right-0" : "left-0")}
        >
           <button onClick={(e) => { e.stopPropagation(); onLike(msg.id); }} className="px-3 py-1.5 hover:bg-white/5 rounded-lg text-rose-400 text-xs font-semibold whitespace-nowrap">{msg.liked ? 'Unlike' : 'Like'}</button>
           {!isMe && <button onClick={(e) => { e.stopPropagation(); onReply(msg); }} className="px-3 py-1.5 hover:bg-white/5 rounded-lg text-gray-300 text-xs font-semibold whitespace-nowrap">{t("chat.reply", "Reply")}</button>}
           <button onClick={(e) => { e.stopPropagation(); onDelete(msg.id); }} className="px-3 py-1.5 hover:bg-white/5 rounded-lg text-gray-300 text-xs font-semibold whitespace-nowrap">{isMe ? "Unsend" : "Delete"}</button>
        </motion.div>
      )}
      
      {msg.replyTo && (
        <div className="bg-white/5 border-l-2 border-mystic-purple rounded-lg p-2 mb-1 text-xs text-gray-400 mr-auto opacity-70 italic line-clamp-1 truncate min-w-[120px] max-w-full">
          Replying to: {msg.replyTo}
        </div>
      )}
      
      <div 
        onClick={() => onSelect(isSelected ? null as any : msg.id)}
        className={clsx(
          "rounded-2xl text-[15px] leading-snug cursor-pointer transition-transform active:scale-95 relative",
          isMe && !msg.tarotCard ? "bg-mystic-purple text-white justify-end" : (!msg.tarotCard && "bg-white/10 text-gray-100 border border-white/5"),
          msg.imageUrl ? "p-2" : (msg.tarotCard ? "" : "p-3"),
          isMe ? "rounded-br-sm shadow-sm" : "rounded-bl-sm shadow-sm"
        )}
      >
        {msg.tarotCard && <TarotShareView cardName={msg.tarotCard.name} cardImageUrl={msg.tarotCard.image} meaning={msg.tarotCard.meaning} />}
        {msg.imageUrl && <ImageMessageView imageUrl={msg.imageUrl} />}
        {msg.hasVoiceNote && <VoiceNotePlayer isMe={isMe} duration={msg.voiceDuration} />}
        {msg.text && !msg.hasVoiceNote && !msg.tarotCard && <TextMessageView text={msg.text} />}
        
        {msg.liked && (
          <div className="absolute -bottom-2 -right-2 bg-[#1a1a24] border border-white/10 rounded-full p-1 shadow-sm text-[10px] leading-none flex items-center justify-center w-6 h-6">
            ❤️
          </div>
        )}
      </div>
      <span className="text-[10px] text-gray-500 mt-1 px-1 font-medium">
        {format(new Date(msg.timestamp), 'HH:mm')}
      </span>
    </motion.div>
  );
}
