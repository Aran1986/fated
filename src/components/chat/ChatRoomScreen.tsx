import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import clsx from 'clsx';
import { format } from 'date-fns';
import ProfileModal from '../ProfileModal';
import PhotoCarouselModal from '../PhotoCarouselModal';
import ChatOptionsDropdown from './ChatOptionsDropdown';
import { useLanguage } from '../../contexts/LanguageContext';
import ChatHeader from './ChatHeader';
import ChatInputPanel from './ChatInputPanel';
import MessageBubble, { MessageData } from './MessageBubble';
import { useChatSocket } from '../../hooks/useChatSocket';

interface LocalMessage extends MessageData {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
  hasVoiceNote?: true;
  liked?: boolean;
  replyTo?: string;
}

export default function ChatRoomScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, locale } = useLanguage();
  const [profile, setProfile] = useState<any>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [isOptionsModalOpen, setIsOptionsModalOpen] = useState(false);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<LocalMessage | null>(null);
  
  const { messages: socketMessages, isConnected, isTyping, sendMessage } = useChatSocket(id, profile, locale);
  const status = isTyping ? 'typing...' : 'online';
  const [localMessages, setLocalMessages] = useState<LocalMessage[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/matches').then(res => res.json()).then(data => {
      const p = data.matches.find((m: any) => m.id === id);
      setProfile(p);
      if (id) {
        try {
           const history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
           if (!history.includes(id)) {
              localStorage.setItem('chatHistory', JSON.stringify([id, ...history]));
           }
        } catch {}
      }
    }).catch(() => {});
  }, [id]);

  useEffect(() => {
    // Map socket messages to our local format
    const mapped = socketMessages.map(m => ({
       id: m.id,
       sender: m.senderId === 'me' ? 'user' : 'them',
       text: m.text,
       timestamp: m.timestamp
    }));
    setLocalMessages(mapped);
    setTimeout(() => scrollToBottom(), 100);
  }, [socketMessages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (text: string) => {
    if (!text.trim()) return;
    sendMessage((replyingTo ? `(Replying to: ${replyingTo.text.slice(0, 15)}...) ` : '') + text);
    setReplyingTo(null);
  };

  const handleSendVoiceNote = (duration: string) => {
    sendMessage(`🎙️ Voice note (${duration})`);
    setReplyingTo(null);
  };

  const toggleLike = (msgId: string) => {
    setLocalMessages(msgs => msgs.map(m => m.id === msgId ? { ...m, liked: !m.liked } : m));
    setSelectedMessageId(null);
  };

  if (!profile) return <div className="min-h-screen bg-astral-dark" />;

  const profilePhotos = profile.photos && profile.photos.length > 0 ? profile.photos : [profile.profile_picture_url];

  return (
    <div className="flex flex-col h-screen bg-astral-dark relative">
      <ChatHeader 
        name={profile.full_name}
        age={profile.age}
        avatarUrl={profile.profile_picture_url}
        status={isConnected ? status : 'connecting...'}
        onBack={() => navigate('/messages')}
        onAvatarClick={() => setIsPhotoModalOpen(true)}
        onNameClick={() => setIsProfileModalOpen(true)}
        onOptionsClick={() => setIsOptionsModalOpen(true)}
      />

      <main className="flex-1 overflow-y-auto p-4 space-y-4 pb-4 w-full max-w-md mx-auto">
        <div className="text-center my-6">
          <span className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
            Cosmic Connection Established
          </span>
        </div>

        {localMessages.map((msg, i) => {
          const isMe = msg.sender === 'user';
          const isSelected = selectedMessageId === (msg.id || i.toString());
          
          return (
            <MessageBubble 
              key={msg.id || i}
              msg={msg as any}
              isMe={isMe}
              isSelected={isSelected}
              onSelect={(msgId) => setSelectedMessageId(msgId)}
              onLike={toggleLike}
              onReply={(m) => { setReplyingTo(m as any); setSelectedMessageId(null); }}
              onDelete={(msgId) => { setLocalMessages(localMessages.filter(m => m.id !== msgId)); setSelectedMessageId(null); }}
            />
          );
        })}
        
        {isTyping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex w-16 bg-white/5 p-3 rounded-2xl rounded-bl-sm border border-white/5 gap-1.5 items-center">
            <span className="w-1.5 h-1.5 bg-mystic-purple rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            <span className="w-1.5 h-1.5 bg-mystic-purple rounded-full animate-bounce [animation-delay:-0.15s]"></span>
            <span className="w-1.5 h-1.5 bg-mystic-purple rounded-full animate-bounce"></span>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} className="h-2" />
      </main>

      <div className="bg-astral-dark border-t border-white/5 pb-safe z-30 w-full max-w-md mx-auto relative flex flex-col">
        <AnimatePresence>
           {replyingTo && (
             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="p-2 px-4 bg-white/5 border-b border-white/5 flex justify-between items-center text-xs text-gray-300">
               <div><span className="font-bold text-mystic-purple">Replying to {profile.full_name}:</span> {replyingTo.text.slice(0,40)}...</div>
               <button onClick={() => setReplyingTo(null)} className="p-1 hover:bg-white/10 rounded-full"><X className="w-3 h-3" /></button>
             </motion.div>
           )}
        </AnimatePresence>

        <ChatInputPanel 
          onSendMessage={handleSendMessage}
          onSendVoiceNote={handleSendVoiceNote}
          onAttachClick={() => alert('Attachment/Upload mock')}
          onVideoMessageClick={() => alert('Record Video Message')}
        />
      </div>
      
      <ProfileModal profile={profile} isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
      <PhotoCarouselModal photos={profilePhotos} isOpen={isPhotoModalOpen} onClose={() => setIsPhotoModalOpen(false)} />
      <ChatOptionsDropdown profileName={profile?.full_name || 'User'} isOpen={isOptionsModalOpen} onClose={() => setIsOptionsModalOpen(false)} />
    </div>
  );
}
