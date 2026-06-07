import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, MessageCircle, X } from 'lucide-react';

export interface NearbyProfilePreviewProps {
  profile: any | null;
  onClose: () => void;
  onConnect: (id: string) => void;
}

export default function NearbyProfilePreview({ profile, onClose, onConnect }: NearbyProfilePreviewProps) {
  return (
    <AnimatePresence>
      {profile && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.95 }}
          className="absolute bottom-6 left-6 right-6 z-50 pointer-events-auto"
        >
          <div className="bg-[#1a1a24]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-4 shadow-2xl cosmic-border flex overflow-hidden">
            {/* Background glowing effect */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-mystic-purple/10 rounded-full blur-3xl pointer-events-none" />
            
            <button 
              onClick={onClose}
              className="absolute top-3 right-3 p-1.5 bg-black/40 rounded-full text-gray-400 hover:text-white transition-colors z-10"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex gap-4 items-center w-full relative z-10">
              <img 
                src={profile.profile_picture_url} 
                alt={profile.full_name}
                className="w-20 h-20 rounded-2xl object-cover shadow-lg border border-white/10" 
              />
              
              <div className="flex-1 min-w-0">
                <h3 className="font-display font-bold text-xl truncate pr-6">{profile.full_name}</h3>
                <div className="flex items-center gap-1.5 text-gray-400 text-xs mt-1 mb-3">
                  <MapPin className="w-3.5 h-3.5 text-mystic-purple" />
                  <span>{profile.distance} km away</span>
                </div>
                
                <button 
                  onClick={() => onConnect(profile.id)}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-mystic-purple to-cosmic-gold text-white text-sm font-bold py-2 px-4 rounded-xl shadow-lg shadow-mystic-purple/20 hover:scale-[1.02] active:scale-95 transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  Connect
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
