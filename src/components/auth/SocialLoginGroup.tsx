import React from 'react';
import { Github, Twitter, Facebook, Instagram, Send, Triangle, Database } from 'lucide-react';

const GoogleIcon = () => (
  <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

const AppleIcon = () => (
  <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
    <path d="M16.82 11.23c-.02-2.31 1.88-3.41 1.96-3.46-1.07-1.57-2.73-1.78-3.32-1.81-1.41-.15-2.76.84-3.48.84-.73 0-1.83-.82-2.99-.8-1.5.02-2.89.87-3.66 2.21-1.56 2.69-.4 6.67 1.11 8.86.74 1.07 1.61 2.26 2.76 2.22 1.12-.04 1.54-.72 2.9-.72 1.34 0 1.74.72 2.9.7 1.19-.02 1.95-1.1 2.67-2.14.83-1.21 1.18-2.38 1.2-2.44-.02-.02-2.25-.86-2.27-3.46h.22zM14.96 4.54c.61-.75 1.02-1.78.89-2.81-1.02.04-2.26.68-2.87 1.43-.55.65-.99 1.71-.85 2.72 1.12.09 2.2-.55 2.83-1.34z"/>
  </svg>
);

export interface SocialLoginGroupProps {
  onLogin?: (provider: string) => void;
}

export default function SocialLoginGroup({ onLogin }: SocialLoginGroupProps) {
  const providers = [
    { id: 'google', name: 'Google', icon: <GoogleIcon />, color: 'bg-white text-gray-900 hover:bg-gray-100' },
    { id: 'apple', name: 'Apple', icon: <AppleIcon />, color: 'bg-black text-white border border-white/20 hover:bg-white/10' },
    { id: 'twitter', name: 'X (Twitter)', icon: <Twitter className="w-5 h-5 flex-shrink-0" />, color: 'bg-[#1DA1F2] text-white hover:bg-[#1a91da]' },
    { id: 'facebook', name: 'Facebook', icon: <Facebook className="w-5 h-5 flex-shrink-0" />, color: 'bg-[#1877F2] text-white hover:bg-[#166fe5]' },
    { id: 'instagram', name: 'Instagram', icon: <Instagram className="w-5 h-5 flex-shrink-0" />, color: 'bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white hover:opacity-90' },
    { id: 'github', name: 'GitHub', icon: <Github className="w-5 h-5 flex-shrink-0" />, color: 'bg-[#333] text-white hover:bg-[#242424]' },
    { id: 'telegram', name: 'Telegram', icon: <Send className="w-5 h-5 flex-shrink-0" />, color: 'bg-[#229ED9] text-white hover:bg-[#1e8ec2]' },
    { id: 'supabase', name: 'Supabase', icon: <Database className="w-5 h-5 flex-shrink-0" />, color: 'bg-[#3ECF8E] text-[#1a1a1a] hover:bg-[#36ba7f]' },
    { id: 'vercel', name: 'Vercel', icon: <Triangle className="w-5 h-5 flex-shrink-0" fill="currentColor" />, color: 'bg-white text-black hover:bg-gray-200' },
  ];

  return (
    <div className="grid grid-cols-1 gap-2">
      <div className="grid grid-cols-2 gap-2 mb-2">
        {providers.slice(0, 2).map(p => (
          <button
            key={p.id}
            onClick={(e) => { e.preventDefault(); onLogin?.(p.id); }}
            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold transition-all shadow-sm ${p.color}`}
          >
            {p.icon}
            <span className="text-sm">{p.name}</span>
          </button>
        ))}
      </div>
      
      <div className="grid grid-cols-3 gap-2">
        {providers.slice(2).map(p => (
          <button
            key={p.id}
            onClick={(e) => { e.preventDefault(); onLogin?.(p.id); }}
            className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl transition-all shadow-sm ${p.color}`}
            title={`Login with ${p.name}`}
          >
            {p.icon}
            <span className="text-[10px] uppercase font-bold opacity-90">{p.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
