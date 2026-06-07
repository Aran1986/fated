import React from 'react';
import { motion } from 'motion/react';
import { MessageCircle, Star } from 'lucide-react';
import Badge from '../ui/Badge';
import MatchPortrait from './MatchPortrait';
import MatchBasicData from './MatchBasicData';
import MatchAstrologyStrip from './MatchAstrologyStrip';

export interface MatchDetails {
  id: string;
  full_name: string;
  sun_sign: string;
  moon_sign: string;
  bio: string;
  compatibility: number;
  profile_picture_url: string;
  location?: string;
  photos?: string[];
  age?: number;
}

export interface MatchCardProps {
  key?: React.Key;
  match: MatchDetails;
  onSelectProfile: (match: MatchDetails) => void;
  onChatClick: (matchId: string) => void;
  delay?: number;
  getLocationString?: (loc: string) => string;
}

export default function MatchCard({ match, onSelectProfile, onChatClick, delay = 0, getLocationString }: MatchCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ delay }}
      className="relative rounded-3xl overflow-hidden bg-white/5 cosmic-border group"
    >
      <MatchPortrait 
        url={match.profile_picture_url} 
        photos={match.photos} 
        alt={match.full_name} 
        onClick={() => onSelectProfile(match)}
      />

      {/* Compatibility Badge goes over the portrait layer via absolute positioning */}
      <Badge variant="glass" className="absolute top-4 right-4 gap-1 z-10 !px-3 !py-1.5 pointer-events-none">
        <Star className="w-4 h-4 text-cosmic-gold fill-cosmic-gold" />
        <span className="font-bold text-sm text-cosmic-gold">{match.compatibility}%</span>
      </Badge>

      <div className="p-5 relative z-10 -mt-20 pointer-events-none">
        <div className="flex justify-between items-end mb-2">
          <MatchBasicData 
            name={match.full_name} 
            age={match.age} 
            location={getLocationString ? (match.location && getLocationString(match.location)) || match.location : match.location}
            onNameClick={() => onSelectProfile(match)}
          />
          
          <button 
            onClick={(e) => { 
              e.stopPropagation(); 
              onChatClick(match.id); 
            }}
            className="w-14 h-14 rounded-full bg-mystic-purple text-white justify-center items-center flex hover:bg-mystic-purple/80 transition-transform hover:scale-105 shadow-lg shadow-mystic-purple/20 pointer-events-auto"
            aria-label="Start Chat"
          >
            <MessageCircle className="w-6 h-6 fill-current" />
          </button>
        </div>
        
        <MatchAstrologyStrip 
          sunSign={match.sun_sign} 
          moonSign={match.moon_sign} 
        />
        
        <p className="text-sm text-gray-300 line-clamp-2 md:line-clamp-3 leading-relaxed pointer-events-auto cursor-pointer" onClick={() => onSelectProfile(match)}>
          {match.bio}
        </p>
      </div>
    </motion.div>
  );
}
