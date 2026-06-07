import React, { useState } from 'react';
import { Play, Pause } from 'lucide-react';
import clsx from 'clsx';

export interface VoiceNotePlayerProps {
  duration?: string;
  isMe?: boolean;
}

export default function VoiceNotePlayer({ duration = "0:14", isMe = false }: VoiceNotePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="flex items-center gap-3">
      <button 
        onClick={(e) => { e.stopPropagation(); setIsPlaying(!isPlaying); }}
        className={clsx(
          "w-10 h-10 rounded-full flex items-center justify-center transition-transform active:scale-95 shrink-0",
          isMe ? "bg-white text-mystic-purple" : "bg-mystic-purple text-white"
        )}
      >
        {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
      </button>

      <div className="flex-1 flex items-center gap-0.5 w-24">
        {Array.from({ length: 15 }).map((_, i) => (
          <div 
            key={i} 
            className={clsx(
              "w-1 rounded-full",
              isMe ? "bg-white/70" : "bg-mystic-purple/50"
            )}
            style={{ 
              height: `${Math.max(8, Math.random() * 24)}px`,
              animation: isPlaying ? `waveform 1s ease-in-out infinite alternate ${i * 0.1}s` : 'none'
            }}
          />
        ))}
      </div>

      <span className={clsx("text-xs font-mono shrink-0 font-medium", isMe ? "text-white/80" : "text-gray-400")}>
        {duration}
      </span>

      <style>{`
        @keyframes waveform {
          0% { transform: scaleY(0.5); }
          100% { transform: scaleY(1.5); }
        }
      `}</style>
    </div>
  );
}
