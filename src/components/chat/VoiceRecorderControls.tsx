import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Send, Trash2, Mic } from 'lucide-react';

export interface VoiceRecorderControlsProps {
  onCancel: () => void;
  onSend: (duration: string) => void;
}

export default function VoiceRecorderControls({ onCancel, onSend }: VoiceRecorderControlsProps) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds(s => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }} 
      animate={{ opacity: 1, scale: 1 }} 
      className="flex-1 bg-mystic-purple/20 border border-mystic-purple/30 rounded-2xl flex items-center justify-between px-4 h-[44px]"
    >
      <div className="flex items-center gap-3">
        <Mic className="w-5 h-5 text-mystic-purple animate-pulse" />
        <span className="text-white font-mono text-sm tracking-wider font-bold">
          {formatTime(seconds)}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button 
          type="button" 
          onClick={onCancel} 
          className="p-2 text-gray-400 hover:text-rose-400 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
        <button 
          type="button" 
          onClick={() => onSend(formatTime(seconds))} 
          className="bg-mystic-purple text-white p-2 text-xs font-bold rounded-full px-4 hover:bg-mystic-purple/80 transition-colors"
        >
          Send
        </button>
      </div>
    </motion.div>
  );
}
