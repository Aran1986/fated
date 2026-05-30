import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Send, Mic, Play, MoreVertical, Smile, Paperclip, Video, X } from 'lucide-react';
import clsx from 'clsx';
import { format } from 'date-fns';
import ProfileModal from './ProfileModal';
import PhotoCarouselModal from './PhotoCarouselModal';
import ChatOptionsModal from './ChatOptionsModal';

interface Message {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
  hasVoiceNote?: true;
  liked?: boolean;
  replyTo?: string;
}

export default function ChatRoom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [status, setStatus] = useState('online');
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [isOptionsModalOpen, setIsOptionsModalOpen] = useState(false);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [pickerTab, setPickerTab] = useState<'emoji'|'sticker'|'gif'>('emoji');
  
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Fetch profile info initially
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
    });

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'message') {
        setMessages(prev => [...prev, data.message]);
        setTimeout(() => scrollToBottom(), 100);
      } else if (data.type === 'status') {
        setStatus(data.status);
      }
    };

    return () => ws.close();
  }, [id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !wsRef.current) return;
    
    wsRef.current.send(JSON.stringify({
      type: 'message',
      conversationId: `conv_${id}`,
      targetAiId: id,
      text: input,
      userId: localStorage.getItem('astralUserId'),
      replyTo: replyingTo?.text
    }));
    setInput('');
    setReplyingTo(null);
    setShowEmojiPicker(false);
  };

  const toggleLike = (msgId: string) => {
    setMessages(msgs => msgs.map(m => m.id === msgId ? { ...m, liked: !m.liked } : m));
    setSelectedMessageId(null);
  };

  if (!profile) return <div className="min-h-screen bg-astral-dark" />;

  const profilePhotos = profile.photos && profile.photos.length > 0 ? profile.photos : [profile.profile_picture_url];

  return (
    <div className="flex flex-col h-screen bg-astral-dark relative">
      {/* Header */}
      <header className="flex items-center justify-between px-3 py-3 border-b border-white/5 bg-astral-dark/95 backdrop-blur-xl z-20 w-full max-w-md mx-auto pt-safe mt-16">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/matches')} className="p-2 -ml-2 rounded-full hover:bg-white/5 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-300" />
          </button>
          
          <div className="relative cursor-pointer" onClick={() => setIsPhotoModalOpen(true)}>
            <img src={profile.profile_picture_url} className="w-10 h-10 rounded-full object-cover border border-white/10" alt="" />
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-astral-dark"></div>
          </div>
          
          <div className="flex flex-col cursor-pointer pl-1" onClick={() => setIsProfileModalOpen(true)}>
            <h2 className="font-display font-semibold text-[15px] hover:text-mystic-purple transition-colors leading-tight">{profile.full_name}, {profile.age || 24}</h2>
            <AnimatePresence mode="wait">
              <motion.span 
                key={status}
                initial={{ opacity: 0, y: 2 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -2 }}
                className={clsx("text-xs transition-colors block leading-tight mt-0.5", status === 'typing...' ? 'text-mystic-purple animate-pulse font-medium' : 'text-gray-500')}
              >
                {status}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>
        
        <button onClick={() => setIsOptionsModalOpen(true)} className="p-2 text-gray-400 hover:text-white transition-colors rounded-full hover:bg-white/5">
          <MoreVertical className="w-5 h-5" />
        </button>
      </header>

      {/* Messages Area */}
      <main className="flex-1 overflow-y-auto p-4 space-y-4 pb-4">
        <div className="text-center my-6">
          <span className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
            Cosmic Connection Established
          </span>
        </div>

        {messages.map((msg, i) => {
          const isMe = msg.sender === 'user';
          const isSelected = selectedMessageId === (msg.id || i.toString());
          
          return (
            <motion.div 
              key={msg.id || i}
              initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
              className={clsx("flex flex-col max-w-[80%] relative", isMe ? "ml-auto items-end" : "mr-auto items-start")}
            >
              {isSelected && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className={clsx("absolute -top-10 flex gap-2 bg-[#1a1a24] border border-white/10 p-1.5 rounded-xl shadow-xl z-20", isMe ? "right-0" : "left-0")}
                >
                   <button onClick={() => toggleLike(msg.id)} className="p-1.5 hover:bg-white/5 rounded-lg text-rose-400 text-xs font-semibold">{msg.liked ? 'Unlike' : 'Like'}</button>
                   {!isMe && <button onClick={() => { setReplyingTo(msg); setSelectedMessageId(null); }} className="p-1.5 hover:bg-white/5 rounded-lg text-gray-300 text-xs font-semibold">Reply</button>}
                   <button onClick={() => { setMessages(messages.filter(m => m.id !== msg.id)); setSelectedMessageId(null); }} className="p-1.5 hover:bg-white/5 rounded-lg text-gray-300 text-xs font-semibold">{isMe ? "Unsend" : "Delete"}</button>
                </motion.div>
              )}
              
              {msg.replyTo && (
                <div className="bg-white/5 border-l-2 border-mystic-purple rounded-lg p-2 mb-1 text-xs text-gray-400 mr-auto opacity-70 italic line-clamp-1">
                  Replying to: {msg.replyTo}
                </div>
              )}
              
              <div 
                onClick={() => setSelectedMessageId(isSelected ? null : (msg.id || i.toString()))}
                className={clsx(
                  "p-3 rounded-2xl text-[15px] leading-snug cursor-pointer transition-transform active:scale-95 relative",
                  isMe ? "bg-mystic-purple text-white rounded-br-sm shadow-sm" : "bg-white/10 text-gray-100 rounded-bl-sm border border-white/5 shadow-sm"
                )}
              >
                {msg.hasVoiceNote && !isMe ? (
                  <div className="flex items-center gap-3 w-48 mb-2 p-2 bg-astral-dark/50 rounded-xl border border-white/5">
                    <button className="p-2 bg-mystic-purple rounded-full shrink-0">
                      <Play className="w-3.5 h-3.5 fill-current text-white ml-0.5" />
                    </button>
                    <div className="flex-1">
                      <div className="h-1 bg-white/20 rounded-full w-full overflow-hidden">
                        <div className="h-full bg-mystic-purple w-1/3 rounded-full" />
                      </div>
                    </div>
                  </div>
                ) : null}
                <p>{msg.text}</p>
                {msg.liked && (
                  <div className="absolute -bottom-2 -right-2 bg-[#1a1a24] border border-white/10 rounded-full p-1 shadow-sm">
                    ❤️
                  </div>
                )}
              </div>
              <span className="text-[10px] text-gray-500 mt-1 px-1 font-medium">
                {format(new Date(msg.timestamp), 'HH:mm')}
              </span>
            </motion.div>
          );
        })}
        
        {status === 'typing...' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex w-16 bg-white/5 p-3 rounded-2xl rounded-bl-sm border border-white/5 gap-1.5 items-center">
            <span className="w-1.5 h-1.5 bg-mystic-purple rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            <span className="w-1.5 h-1.5 bg-mystic-purple rounded-full animate-bounce [animation-delay:-0.15s]"></span>
            <span className="w-1.5 h-1.5 bg-mystic-purple rounded-full animate-bounce"></span>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} className="h-2" />
      </main>

      {/* Input Area */}
      <div className="bg-astral-dark border-t border-white/5 pb-safe z-30 w-full max-w-md mx-auto relative">
        <AnimatePresence>
           {replyingTo && (
             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="p-2 px-4 bg-white/5 border-b border-white/5 flex justify-between items-center text-xs text-gray-300">
               <div><span className="font-bold text-mystic-purple">Replying to {profile.full_name}:</span> {replyingTo.text.slice(0,40)}...</div>
               <button onClick={() => setReplyingTo(null)} className="p-1 hover:bg-white/10 rounded-full"><X className="w-3 h-3" /></button>
             </motion.div>
           )}
           {showEmojiPicker && (
             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute bottom-[calc(100%+10px)] left-2 bg-[#1a1a24] border border-white/10 w-[340px] max-w-[calc(100vw-16px)] h-80 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden">
               <div className="flex gap-4 p-3 border-b border-white/10 bg-[#1a1a24]">
                 <button type="button" className={`text-sm font-bold tracking-wider ${pickerTab === 'emoji' ? 'text-cosmic-gold' : 'text-gray-400 hover:text-gray-200'}`} onClick={() => setPickerTab('emoji')}>Emoji</button>
                 <button type="button" className={`text-sm font-bold tracking-wider ${pickerTab === 'sticker' ? 'text-cosmic-gold' : 'text-gray-400 hover:text-gray-200'}`} onClick={() => setPickerTab('sticker')}>Stickers</button>
                 <button type="button" className={`text-sm font-bold tracking-wider ${pickerTab === 'gif' ? 'text-cosmic-gold' : 'text-gray-400 hover:text-gray-200'}`} onClick={() => setPickerTab('gif')}>GIFs</button>
               </div>
               
               <div className="px-3 py-2 bg-black/20">
                 <input 
                   type="text" 
                   placeholder={`Search ${pickerTab}...`} 
                   className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-sm text-white focus:outline-none focus:border-mystic-purple"
                 />
               </div>

               <div className="p-3 overflow-y-auto flex-1">
                 {pickerTab === 'emoji' && (
                   <div className="space-y-4">
                     <div>
                       <p className="text-xs text-gray-500 font-bold mb-2 uppercase">Smileys</p>
                       <div className="grid grid-cols-7 gap-2 text-2xl">
                         {['😀','😃','😄','😁','😆','😅','😂','🤣','🥲','☺️','😊','😇','🙂','🙃','😉','😌','😍','🥰','😘','😗','😙','😚','😋','😛','😝','😜','🤪','🤨','🧐','🤓','😎','🥸','🤩','🥳','😏','😒','😞','😔','😟','😕','🙁','☹️','😣','😖','😫','😩','🥺','😢','😭','😤','😠','😡','🤬','🤯','😳','🥵','🥶','😱','😨','😰','😥','😓','🤗','🤔','🤭','🤫','🤥','😶','😐','😑','😬','🙄','😯','😦','😧','😮','😲','🥱','😴','🤤','😪','😵','🤐','🥴','🤢','🤮','🤧','😷','🤒','🤕','🤑','🤠','😈','👿','👹','👺','🤡','💩','👻','💀','☠️','👽','👾','🤖','🎃','😺','😸','😹','😻','😼','😽','🙀','😿','😾'].map(emoji => (
                           <button type="button" key={emoji} onClick={() => { setInput(i => i + emoji); }} className="hover:scale-125 transition-transform">{emoji}</button>
                         ))}
                       </div>
                     </div>
                   </div>
                 )}
                 {pickerTab === 'sticker' && (
                   <div className="grid grid-cols-3 gap-2">
                     <button type="button" className="h-24 bg-white/5 rounded-xl border border-white/10 flex flex-col items-center justify-center text-3xl hover:bg-white/10 transition-colors" onClick={() => { alert('Sent Sticker: Mystical Orb'); setShowEmojiPicker(false); }}>🔮<span className="text-[10px] text-gray-400 mt-2">Orb</span></button>
                     <button type="button" className="h-24 bg-white/5 rounded-xl border border-white/10 flex flex-col items-center justify-center text-3xl hover:bg-white/10 transition-colors" onClick={() => { alert('Sent Sticker: Shooting Star'); setShowEmojiPicker(false); }}>💫<span className="text-[10px] text-gray-400 mt-2">Star</span></button>
                     <button type="button" className="h-24 bg-white/5 rounded-xl border border-white/10 flex flex-col items-center justify-center text-3xl hover:bg-white/10 transition-colors" onClick={() => { alert('Sent Sticker: Alien Peace'); setShowEmojiPicker(false); }}>👽<span className="text-[10px] text-gray-400 mt-2">Peace</span></button>
                     <button type="button" className="h-24 bg-white/5 rounded-xl border border-white/10 flex flex-col items-center justify-center text-3xl hover:bg-white/10 transition-colors" onClick={() => { alert('Sent Sticker: Saturn'); setShowEmojiPicker(false); }}>🪐<span className="text-[10px] text-gray-400 mt-2">Saturn</span></button>
                     <button type="button" className="h-24 bg-white/5 rounded-xl border border-white/10 flex flex-col items-center justify-center text-3xl hover:bg-white/10 transition-colors" onClick={() => { alert('Sent Sticker: Rocket'); setShowEmojiPicker(false); }}>🚀<span className="text-[10px] text-gray-400 mt-2">Rocket</span></button>
                     <button type="button" className="h-24 bg-white/5 rounded-xl border border-white/10 flex flex-col items-center justify-center text-3xl hover:bg-white/10 transition-colors" onClick={() => { alert('Sent Sticker: Telescope'); setShowEmojiPicker(false); }}>🔭<span className="text-[10px] text-gray-400 mt-2">Space</span></button>
                   </div>
                 )}
                 {pickerTab === 'gif' && (
                   <div className="grid grid-cols-2 gap-2">
                     <button type="button" className="h-28 bg-gradient-to-br from-purple-500/20 to-blue-500/20 rounded-xl border border-white/10 flex flex-col items-center justify-center hover:bg-white/10 transition-colors relative overflow-hidden" onClick={() => { alert('Sent GIF: Cosmic Drift'); setShowEmojiPicker(false); }}>
                       <div className="absolute inset-x-0 bottom-0 bg-black/50 p-1 text-[10px] font-bold text-center">GIPHY</div>
                       <span className="text-4xl text-white/50">🌌</span>
                     </button>
                     <button type="button" className="h-28 bg-gradient-to-br from-pink-500/20 to-orange-500/20 rounded-xl border border-white/10 flex flex-col items-center justify-center hover:bg-white/10 transition-colors relative overflow-hidden" onClick={() => { alert('Sent GIF: Mind Blown'); setShowEmojiPicker(false); }}>
                       <div className="absolute inset-x-0 bottom-0 bg-black/50 p-1 text-[10px] font-bold text-center">TENOR</div>
                       <span className="text-4xl text-white/50">🤯</span>
                     </button>
                     <button type="button" className="h-28 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-xl border border-white/10 flex flex-col items-center justify-center hover:bg-white/10 transition-colors relative overflow-hidden" onClick={() => { alert('Sent GIF: Matrix Code'); setShowEmojiPicker(false); }}>
                       <div className="absolute inset-x-0 bottom-0 bg-black/50 p-1 text-[10px] font-bold text-center">GIPHY</div>
                       <span className="text-4xl text-white/50">👨‍💻</span>
                     </button>
                     <button type="button" className="h-28 bg-gradient-to-br from-rose-500/20 to-red-500/20 rounded-xl border border-white/10 flex flex-col items-center justify-center hover:bg-white/10 transition-colors relative overflow-hidden" onClick={() => { alert('Sent GIF: Heart Beat'); setShowEmojiPicker(false); }}>
                       <div className="absolute inset-x-0 bottom-0 bg-black/50 p-1 text-[10px] font-bold text-center">TENOR</div>
                       <span className="text-4xl text-white/50">❤️</span>
                     </button>
                   </div>
                 )}
               </div>
             </motion.div>
           )}
        </AnimatePresence>
        <div className="p-3">
          <form onSubmit={sendMessage} className="flex items-end gap-2">
            <button type="button" onClick={() => setShowEmojiPicker(!showEmojiPicker)} className="p-2.5 text-gray-400 hover:text-white rounded-full transition-colors flex-shrink-0 self-center">
              <Smile className="w-6 h-6" />
            </button>
            <div className="flex-1 bg-[#1a1a24] border border-white/10 rounded-2xl flex items-center min-h-[44px]">
              <textarea 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(e); } }}
                placeholder="Message" 
                className="flex-1 bg-transparent px-3 py-3 text-[15px] text-white focus:outline-none resize-none max-h-[120px]"
                rows={1}
              />
              <button type="button" onClick={() => alert('Attachment/Upload mock')} className="p-2 text-gray-400 hover:text-white transition-colors mr-1">
                <Paperclip className="w-5 h-5" />
              </button>
            </div>
            {input.trim() ? (
              <button 
                type="submit" 
                className="p-3 bg-mystic-purple text-white rounded-full transition-colors shadow-lg shadow-mystic-purple/20 flex-shrink-0 self-center">
                <Send className="w-5 h-5 -ml-0.5" />
              </button>
            ) : (
              <div className="flex items-center gap-1 self-center shrink-0">
                <button type="button" onClick={() => alert('Record Voice Note')} className="p-2.5 text-mystic-purple hover:bg-mystic-purple/20 rounded-full transition-colors">
                  <Mic className="w-6 h-6" />
                </button>
                <button type="button" onClick={() => alert('Record Video Message')} className="p-2.5 text-mystic-purple hover:bg-mystic-purple/20 rounded-full transition-colors">
                  <Video className="w-6 h-6" />
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
      
      <ProfileModal profile={profile} isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
      <PhotoCarouselModal photos={profilePhotos} isOpen={isPhotoModalOpen} onClose={() => setIsPhotoModalOpen(false)} />
      <ChatOptionsModal profileName={profile.full_name} isOpen={isOptionsModalOpen} onClose={() => setIsOptionsModalOpen(false)} />
    </div>
  );
}
