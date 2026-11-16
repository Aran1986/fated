import React, { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Send, Mic, Video, Paperclip, Smile } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import EmojiStickerMenu from './EmojiStickerMenu';
import VoiceRecorderControls from './VoiceRecorderControls';

export interface ChatInputPanelProps {
  onSendMessage: (text: string) => void;
  onSendVoiceNote: (duration: string) => void;
  onAttachClick: () => void;
  onVideoMessageClick: () => void;
}

export default function ChatInputPanel({ onSendMessage, onSendVoiceNote, onAttachClick, onVideoMessageClick }: ChatInputPanelProps) {
  const { t } = useLanguage();
  const [input, setInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input);
    setInput('');
    setShowEmojiPicker(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    setInput(i => i + emoji);
  };

  const handleMediaSelect = (media: string) => {
    onSendMessage(media);
    setShowEmojiPicker(false);
  };

  return (
    <div className="relative p-3 bg-astral-dark border-t border-white/5 pb-safe z-30 w-full max-w-md mx-auto">
      <AnimatePresence>
        {showEmojiPicker && (
          <EmojiStickerMenu 
            onEmojiSelect={handleEmojiSelect}
            onStickerSelect={handleMediaSelect}
            onGifSelect={handleMediaSelect}
          />
        )}
      </AnimatePresence>
      
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        {!isRecording && (
          <button 
            type="button" 
            onClick={() => setShowEmojiPicker(!showEmojiPicker)} 
            className="p-2.5 text-gray-400 hover:text-white rounded-full transition-colors flex-shrink-0 self-center"
          >
            <Smile className="w-6 h-6" />
          </button>
        )}

        {isRecording ? (
          <VoiceRecorderControls 
            onCancel={() => setIsRecording(false)}
            onSend={(duration) => {
              onSendVoiceNote(duration);
              setIsRecording(false);
            }}
          />
        ) : (
          <div className="flex-1 bg-[#1a1a24] border border-white/10 rounded-2xl flex items-center min-h-[44px]">
            <textarea 
              dir="auto"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('chat.message', 'Message')} 
              className="flex-1 bg-transparent px-3 py-3 text-[15px] text-white focus:outline-none resize-none max-h-[120px]"
              rows={1}
            />
            <button 
              type="button" 
              onClick={onAttachClick} 
              className="p-2 text-gray-400 hover:text-white transition-colors mr-1"
            >
              <Paperclip className="w-5 h-5" />
            </button>
          </div>
        )}

        {!isRecording && (
          input.trim() ? (
            <button 
              type="submit" 
              className="p-3 bg-mystic-purple text-white rounded-full transition-colors shadow-lg shadow-mystic-purple/20 flex-shrink-0 self-center"
            >
              <Send className="w-5 h-5 -ml-0.5" />
            </button>
          ) : (
            <div className="flex items-center gap-1 self-center shrink-0">
              <button 
                type="button" 
                onClick={() => setIsRecording(true)} 
                className="p-2.5 text-mystic-purple hover:bg-mystic-purple/20 rounded-full transition-colors"
              >
                <Mic className="w-6 h-6" />
              </button>
              <button 
                type="button" 
                onClick={onVideoMessageClick} 
                className="p-2.5 text-mystic-purple hover:bg-mystic-purple/20 rounded-full transition-colors"
              >
                <Video className="w-6 h-6" />
              </button>
            </div>
          )
        )}
      </form>
    </div>
  );
}
