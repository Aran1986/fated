import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, Star, Lock, MapPin, Filter, Flame, X } from 'lucide-react';
import ProfileModal from './ProfileModal';
import { useLanguage } from '../contexts/LanguageContext';

interface Match {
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

interface Like {
  id: string;
  blurred_url: string;
  locked: boolean;
}

export default function MatchFeed({ showOnlyLiked = false }: { showOnlyLiked?: boolean }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  
  const getZodiac = (sign: string) => sign ? t(`zodiac.${sign.toLowerCase()}`, sign) : '';
  const getLocation = (loc: string) => {
    if (!loc) return '';
    if (loc.includes('Los Angeles')) return t('loc.la', loc);
    if (loc.includes('London')) return t('loc.london', loc);
    if (loc.includes('Paris')) return t('loc.paris', loc);
    return loc;
  };

  const [matches, setMatches] = useState<Match[]>([]);
  const [likes, setLikes] = useState<Like[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<Match | null>(null);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);
  const [hasPremium, setHasPremium] = useState(false);

  useEffect(() => {
    fetch('/api/matches').then(res => res.json()).then(data => {
      if (showOnlyLiked) {
        try {
          const history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
          setMatches(data.matches.filter((m: Match) => history.includes(m.id)));
        } catch {
          setMatches([]);
        }
      } else {
        setMatches(data.matches);
      }
    });
    fetch('/api/likes').then(res => res.json()).then(data => setLikes(data.likes));
  }, [showOnlyLiked]);

  const handleSecretAdmirerClick = async (likeId: string) => {
    const userId = localStorage.getItem('astralUserId');
    if (!userId) return;
    
    try {
      const res = await fetch('/api/likes/unblur', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ userId, likeId })
      });
      const data = await res.json();
      if (!res.ok) {
         alert(data.error);
         setIsPremiumModalOpen(true);
      } else {
         alert("Secret admirer revealed! Cost: 3 tokens (Free for VIP)");
         setLikes(likes.map(l => l.id === likeId ? { ...l, locked: false, blurred_url: l.blurred_url.replace('&blur=20', '&blur=0') } : l));
      }
    } catch(e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen flex flex-col space-y-8 overflow-y-auto pb-24 relative">
      <div className="sticky top-0 bg-astral-dark/80 backdrop-blur-md z-30 px-4 py-4 border-b border-white/5 flex justify-between items-center">
        <h1 className="font-display font-bold text-xl">{showOnlyLiked ? t('feed.chats', 'Chats') : t('feed.discover', 'Discover')}</h1>
        {!showOnlyLiked && (
          <button onClick={() => setIsFilterModalOpen(true)} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors pointer-events-auto">
            <Filter className="w-4 h-4 text-gray-300" />
          </button>
        )}
      </div>

      {!showOnlyLiked && (
        <section className="px-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-sm uppercase tracking-widest text-gray-400">{t('feed.admirers', 'Secret Admirers')}</h2>
            <span className="text-xs bg-mystic-purple/20 text-mystic-purple px-2 py-1 rounded-full font-bold">{likes.length} {t('feed.new', 'New')}</span>
          </div>
          
          <div className="flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar">
            {likes.map((like, i) => (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}
                key={like.id} 
                className="relative w-20 h-20 flex-shrink-0 snap-center rounded-full overflow-hidden border-2 border-mystic-purple/30 group cursor-pointer"
                onClick={() => handleSecretAdmirerClick(like.id)}
              >
                <img src={like.blurred_url} alt="Blurred admirer" className={`w-full h-full object-cover transition-transform duration-700 ${like.locked ? 'opacity-80 blur-[4px]' : 'opacity-100 group-hover:scale-110'}`} />
                {like.locked && (
                  <div className="absolute inset-0 bg-astral-dark/40 flex items-center justify-center">
                    <Lock className="w-4 h-4 text-white drop-shadow-md" />
                  </div>
                )}
              </motion.div>
            ))}
            {!hasPremium && (
              <div onClick={() => setIsPremiumModalOpen(true)} className="w-20 h-20 flex-shrink-0 flex items-center justify-center rounded-full border border-dashed border-white/20 text-[10px] uppercase text-center text-gray-500 font-medium cursor-pointer hover:bg-white/5 transition-colors">
                {t('feed.unlock', 'Unlock More')}
              </div>
            )}
          </div>
        </section>
      )}

      <section className="px-4">
        {!showOnlyLiked && <h2 className="font-display font-bold text-2xl mb-6">{t('feed.alignments', 'Cosmic Alignments')}</h2>}
        
        {showOnlyLiked && matches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <MessageCircle className="w-16 h-16 text-white/10 mb-4" />
            <h3 className="text-xl font-display font-bold mb-2">No Active Converstations</h3>
            <p className="text-gray-400 text-sm max-w-[250px]">{t('feed.empty', "The cosmos haven't whispered any messages yet. Start a chat from the Discover page.")}</p>
            <button onClick={() => navigate('/matches')} className="mt-8 bg-white/10 hover:bg-white/20 text-white font-medium py-2 px-6 rounded-full transition-colors">
              {t('feed.btn', 'Discover Matches')}
            </button>
          </div>
        ) : (
        <div className="space-y-6">
          <AnimatePresence>
            {matches.map((match, i) => (
              <motion.div 
                key={match.id}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="relative rounded-3xl overflow-hidden bg-white/5 cosmic-border group"
              >
                <div className="h-80 w-full relative cursor-pointer" onClick={() => setSelectedProfile(match)}>
                  <img src={match.profile_picture_url} className="w-full h-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105" alt={match.full_name} />
                  <div className="absolute inset-0 bg-gradient-to-t from-astral-dark via-astral-dark/40 to-transparent pointer-events-none" />
                  
                  {/* Compatibility Badge */}
                  <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-1.5 z-10">
                    <Star className="w-4 h-4 text-cosmic-gold fill-cosmic-gold" />
                    <span className="font-bold text-sm text-cosmic-gold">{match.compatibility}%</span>
                  </div>
                </div>

                <div className="p-5 relative z-10 -mt-20 pointer-events-none">
                  <div className="flex justify-between items-end mb-2">
                    <div>
                      <h3 className="font-display font-bold text-3xl pointer-events-auto cursor-pointer leading-tight shadow-black drop-shadow-md" onClick={() => setSelectedProfile(match)}>
                        {t('format.name_age', '{name}, {age}').replace('{name}', match.full_name).replace('{age}', String(match.age || 24))}
                      </h3>
                      {match.location && (
                         <div className="flex items-center gap-1.5 text-gray-300 mt-1 text-sm font-medium">
                            <MapPin className="w-3.5 h-3.5" />
                            {getLocation(match.location)}
                         </div>
                      )}
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); navigate(`/chat/${match.id}`); }}
                      className="w-14 h-14 rounded-full bg-mystic-purple text-white justify-center items-center flex hover:bg-mystic-purple/80 transition-transform hover:scale-105 shadow-lg shadow-mystic-purple/20 pointer-events-auto">
                      <MessageCircle className="w-6 h-6 fill-current" />
                    </button>
                  </div>
                  
                  <div className="flex gap-2 my-4">
                    <span className="text-xs bg-white/10 backdrop-blur-sm border border-white/5 px-2.5 py-1.5 rounded-lg text-gray-200 shadow-sm">☀️ {getZodiac(match.sun_sign)}</span>
                    <span className="text-xs bg-white/10 backdrop-blur-sm border border-white/5 px-2.5 py-1.5 rounded-lg text-gray-200 shadow-sm">🌙 {getZodiac(match.moon_sign)}</span>
                  </div>
                  
                  <p className="text-sm text-gray-300 line-clamp-2 md:line-clamp-3 leading-relaxed">{match.bio}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        )}
      </section>

      {/* Mock Filter Modal */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end justify-center">
           <motion.div initial={{ opacity: 0, y: "100%" }} animate={{ opacity: 1, y: 0 }} className="bg-[#13131a] border-t border-white/10 p-6 rounded-t-3xl w-full max-w-sm relative pb-safe">
             <div className="flex justify-between items-center mb-6">
                <h3 className="font-display text-xl font-bold">Astral Filters</h3>
                <button onClick={() => setIsFilterModalOpen(false)} className="p-2 bg-white/5 rounded-full"><X className="w-4 h-4" /></button>
             </div>
             
             <div className="space-y-6">
               <div>
                 <label className="text-xs text-gray-400 uppercase font-semibold">Minimum Compatibility</label>
                 <input type="range" className="w-full accent-mystic-purple mt-2" />
               </div>
               <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Age Range</label>
                  <div className="flex gap-4">
                    <select className="w-1/2 p-3 bg-[#1a1a24] text-white border border-white/10 rounded-xl focus:border-mystic-purple appearance-none outline-none">
                      <option value="18">18</option>
                      <option value="20">20</option>
                      <option value="25">25</option>
                      <option value="30">30</option>
                    </select>
                    <select className="w-1/2 p-3 bg-[#1a1a24] text-white border border-white/10 rounded-xl focus:border-mystic-purple appearance-none outline-none">
                      <option value="35">35</option>
                      <option value="40">40</option>
                      <option value="50">50</option>
                      <option value="99">99</option>
                    </select>
                  </div>
               </div>
               <div>
                 <label className="text-xs text-gray-400 uppercase font-semibold">Sun Sign Preference</label>
                 <select className="w-full mt-2 bg-[#1a1a24] border border-white/10 rounded-xl p-3 text-white appearance-none">
                   <option>Any Sign</option>
                   <option>Fire Signs (Aries, Leo, Sag)</option>
                   <option>Water Signs (Cancer, Scorpio, Pisces)</option>
                   <option>Earth Signs (Taurus, Virgo, Capricorn)</option>
                   <option>Air Signs (Gemini, Libra, Aquarius)</option>
                 </select>
               </div>
             </div>
             <button onClick={() => setIsFilterModalOpen(false)} className="w-full mt-8 bg-mystic-purple text-white font-medium py-3.5 rounded-xl shadow-[0_0_20px_rgba(157,78,221,0.3)]">
               Apply Cosmic Filter
             </button>
           </motion.div>
        </div>
      )}

      {/* Premium Unlock Modal */}
      <AnimatePresence>
        {isPremiumModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto" onClick={() => setIsPremiumModalOpen(false)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-[#1a1a24] border border-cosmic-gold/30 shadow-[0_0_50px_rgba(255,215,0,0.1)] w-full max-w-sm rounded-3xl relative overflow-hidden my-auto" onClick={e => e.stopPropagation()}>
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-mystic-purple via-cosmic-gold to-mystic-purple"></div>
              <button onClick={() => setIsPremiumModalOpen(false)} className="absolute top-4 right-4 p-2 bg-black/40 rounded-full hover:bg-white/10 z-10 transition-colors"><X className="w-4 h-4 text-gray-400" /></button>
              
              <div className="p-8 pb-4 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-cosmic-gold to-mystic-purple rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-cosmic-gold/20">
                  <Flame className="w-8 h-8 text-white fill-current" />
                </div>
                <h2 className="font-display font-bold text-2xl mb-2 text-transparent bg-clip-text bg-gradient-to-br from-cosmic-gold to-white relative">Astral Premium</h2>
                <p className="text-gray-300 text-sm mb-6 max-w-[280px] mx-auto">Unlock your secret admirers, get infinite daily tarots, and see advanced planetary transits.</p>
              </div>

              <div className="flex flex-col gap-3 px-6 pb-8">
                 {/* Free Tier */}
                 <div className="bg-white/5 border border-white/10 p-4 rounded-2xl relative">
                    <h3 className="font-display font-bold text-lg">Mortal Tier</h3>
                    <p className="text-xs text-gray-400 mt-1">Basic cosmic alignments</p>
                    <div className="mt-4 space-y-2">
                       <p className="text-xs text-gray-300 flex items-center gap-2"><span className="text-emerald-400">✓</span> 3 Matches per day</p>
                       <p className="text-xs text-gray-300 flex items-center gap-2"><span className="text-emerald-400">✓</span> Daily Horoscopes</p>
                       <p className="text-xs text-gray-500 flex items-center gap-2"><span>✕</span> Hidden Admirers</p>
                    </div>
                    <div className="mt-4 text-right">
                       <span className="font-bold text-lg">Free</span>
                    </div>
                 </div>

                 {/* Premium Tier */}
                 <div className="bg-mystic-purple/10 border border-mystic-purple/50 p-4 rounded-2xl relative shadow-[0_0_20px_rgba(157,78,221,0.15)]">
                    <div className="absolute top-0 right-0 bg-mystic-purple text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl uppercase tracking-widest">Most Popular</div>
                    <h3 className="font-display font-bold text-lg text-mystic-purple">Cosmic Tier</h3>
                    <p className="text-xs text-gray-400 mt-1">Unlock the universe's full potential</p>
                    <div className="mt-4 space-y-2">
                       <p className="text-xs text-gray-200 flex items-center gap-2"><span className="text-cosmic-gold font-bold">✓</span> Infinite Matches</p>
                       <p className="text-xs text-gray-200 flex items-center gap-2"><span className="text-cosmic-gold font-bold">✓</span> See Who Likes You</p>
                       <p className="text-xs text-gray-200 flex items-center gap-2"><span className="text-cosmic-gold font-bold">✓</span> Advanced Transit Charts</p>
                    </div>
                    <div className="mt-4 flex justify-between items-end">
                       <div className="text-left">
                         <p className="text-[10px] text-gray-400 line-through">$19.99/mo</p>
                         <p className="font-bold text-2xl text-cosmic-gold">$9.99<span className="text-xs text-gray-400 font-normal">/mo</span></p>
                       </div>
                       <button 
                        onClick={() => {
                          setHasPremium(true);
                          setIsPremiumModalOpen(false);
                        }}
                        className="bg-gradient-to-r from-cosmic-gold to-mystic-purple text-white font-bold text-xs uppercase tracking-widest py-2 px-4 rounded-xl hover:scale-105 transition-transform"
                       >
                         Upgrade Now
                       </button>
                    </div>
                 </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <ProfileModal profile={selectedProfile} isOpen={!!selectedProfile} onClose={() => setSelectedProfile(null)} />

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
