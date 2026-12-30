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
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [deletedIds, setDeletedIds] = useState<Set<string>>(new Set());
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const { messages: socketMessages, isConnected, isTyping, sendMessage } = useChatSocket(id, profile, locale);
  const status = isTyping ? 'typing...' : 'online';
  const [localMessages, setLocalMessages] = useState<LocalMessage[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2600);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadProfile = async () => {
      let found: any = null;
      try {
        const res = await fetch('/api/matches');
        if (res.ok) {
          const data = await res.json();
          found = (data.matches || []).find((m: any) => m.id === id);
        }
      } catch {}

      if (!found && id) {
        try {
          const userId = localStorage.getItem('astralUserId') || 'guest_user';
          const feedRes = await fetch(`/api/feed/posts?userId=${encodeURIComponent(userId)}&lang=${encodeURIComponent(locale)}`);
          if (feedRes.ok) {
            const feedData = await feedRes.json();
            const post = (feedData.posts || []).find((p: any) => p.authorId === id);
            if (post) {
              found = {
                id: post.authorId,
                full_name: post.authorName,
                profile_picture_url: post.authorAvatar,
                photos: [post.authorAvatar],
                sun_sign: post.authorZodiac,
                bio: post.content,
                compatibility: 88,
                age: 26,
                location: 'Cosmic Orbit',
              };
            }
          }
        } catch {}
      }

      if (!found && id) {
        const cleanName = id.replace(/^author_/, '').replace(/_/g, ' ');
        found = {
          id,
          full_name: cleanName.replace(/\b\w/g, (c) => c.toUpperCase()) || 'Cosmic Soul',
          profile_picture_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName || 'C')}&background=4c1d95&color=fff`,
          photos: [],
          sun_sign: 'Libra',
          compatibility: 86,
          age: 26,
          location: 'Cosmic Orbit',
          bio: locale.startsWith('fa') ? 'عضو جامعه آسترال.' : 'Astral community member.',
        };
      }

      if (isMounted) {
        setProfile(found);
      }
      if (id) {
        try {
          const history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
          if (Array.isArray(history) && !history.includes(id)) {
            localStorage.setItem('chatHistory', JSON.stringify([id, ...history]));
          }
        } catch {}
      }
    };

    setLikedIds(new Set());
    setDeletedIds(new Set());
    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [id, locale]);

  useEffect(() => {
    const mapped = socketMessages
      .filter((m) => !deletedIds.has(m.id))
      .map((m) => ({
        id: m.id,
        sender: m.senderId === 'me' ? 'user' : 'them',
        text: m.text,
        timestamp: m.timestamp,
        liked: likedIds.has(m.id),
      }));
    setLocalMessages(mapped);
    const timer = setTimeout(() => scrollToBottom(), 100);
    return () => clearTimeout(timer);
  }, [socketMessages, likedIds, deletedIds]);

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
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(msgId)) next.delete(msgId);
      else next.add(msgId);
      return next;
    });
    setSelectedMessageId(null);
  };

  const deleteMessage = (msgId: string) => {
    setDeletedIds((prev) => new Set(prev).add(msgId));
    setSelectedMessageId(null);
  };

  const clearHistory = () => {
    setDeletedIds(new Set(socketMessages.map((m) => m.id)));
    showToast(locale.startsWith('fa') ? 'تاریخچه گفتگو پاک شد.' : 'Chat history cleared.');
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-astral-dark flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-mystic-purple border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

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

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-[120] px-4 py-2 rounded-full bg-[#1a1a24] border border-mystic-purple/40 text-xs text-white shadow-xl"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 overflow-y-auto p-4 space-y-4 pb-4 w-full max-w-md mx-auto">
        <div className="text-center my-6">
          <span className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
            {t('chat.established', 'Cosmic Connection Established')}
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
              onDelete={deleteMessage}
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
          onAttachClick={() => showToast(locale.startsWith('fa') ? 'ارسال فایل به زودی فعال می‌شود.' : 'Attachments coming soon.')}
          onVideoMessageClick={() => showToast(locale.startsWith('fa') ? 'پیام ویدیویی به زودی فعال می‌شود.' : 'Video messages coming soon.')}
        />
      </div>
      
      <ProfileModal profile={profile} isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
      <PhotoCarouselModal photos={profilePhotos} isOpen={isPhotoModalOpen} onClose={() => setIsPhotoModalOpen(false)} />
      <ChatOptionsDropdown
        profileName={profile?.full_name || 'User'}
        isOpen={isOptionsModalOpen}
        onClose={() => setIsOptionsModalOpen(false)}
        onViewProfile={() => setIsProfileModalOpen(true)}
        onClearHistory={clearHistory}
        onNotify={showToast}
      />
    </div>
  );
}
