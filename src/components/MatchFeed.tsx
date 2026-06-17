import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, Lock, Filter, Flame, X } from 'lucide-react';
import ProfileModal from './ProfileModal';
import { useLanguage } from '../contexts/LanguageContext';
import MatchCard, { MatchDetails } from './feed/MatchCard';

interface Like {
  id: string;
  blurred_url: string;
  locked: boolean;
}

export default function MatchFeedView({ showOnlyLiked = false }: { showOnlyLiked?: boolean }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  
  const getLocation = (loc: string) => {
    if (!loc) return '';
    if (loc.includes('Los Angeles')) return t('loc.la', loc);
    if (loc.includes('London')) return t('loc.london', loc);
    if (loc.includes('Paris')) return t('loc.paris', loc);
    return loc;
  };

  const [matches, setMatches] = useState<MatchDetails[]>([]);
  const [likes, setLikes] = useState<Like[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<MatchDetails | null>(null);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);
  const [hasPremium, setHasPremium] = useState(false);
  const [feedType, setFeedType] = useState<'social' | 'matches'>('social');

  useEffect(() => {
    fetch('/api/matches').then(res => res.json()).then(data => {
      if (showOnlyLiked) {
        try {
          const history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
          setMatches(data.matches.filter((m: MatchDetails) => history.includes(m.id)));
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
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-display font-bold text-sm uppercase tracking-widest text-gray-400">{t('feed.stories', 'Cosmic Stories')}</h2>
          </div>
          
          <div className="flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar">
            {/* Self Add Story */}
            <motion.div 
              className="relative w-16 h-16 flex-shrink-0 snap-center rounded-full overflow-hidden border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors"
              onClick={() => alert("Add story feature coming soon!")}
            >
              <span className="text-2xl font-light text-gray-400">+</span>
            </motion.div>
            
            {[1, 2, 3, 4, 5].map((i) => (
              <motion.div 
                key={i} 
                className="relative w-16 h-16 flex-shrink-0 snap-center rounded-full overflow-hidden border-[3px] border-mystic-purple/80 cursor-pointer p-[2px]"
                onClick={() => alert("Viewing story...")}
              >
                <div className="w-full h-full rounded-full overflow-hidden">
                  <img src={`https://images.unsplash.com/photo-${1500000000000 + i}?w=150&h=150&fit=crop&q=60`} alt="Story" className="w-full h-full object-cover" loading="lazy" />
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {!showOnlyLiked && (
        <section className="px-4">
          <div className="flex items-center justify-between mb-4 mt-2">
            <h2 className="font-display font-bold text-sm uppercase tracking-widest text-gray-400">{t('feed.admirers', 'Secret Admirers')}</h2>
            <span className="text-xs bg-mystic-purple/20 text-mystic-purple px-2 py-1 rounded-full font-bold">{likes.length} {t('feed.new', 'New')}</span>
          </div>
          
          <div className="flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar">
            {likes.map((like, i) => (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}
                key={like.id} 
                className="relative w-16 h-16 flex-shrink-0 snap-center rounded-full overflow-hidden border-2 border-mystic-purple/30 group cursor-pointer"
                onClick={() => handleSecretAdmirerClick(like.id)}
              >
                <img src={like.blurred_url} alt="Blurred admirer" className={`w-full h-full object-cover transition-transform duration-700 ${like.locked ? 'opacity-80 blur-[4px]' : 'opacity-100 group-hover:scale-110'}`} loading="lazy" />
                {like.locked && (
                  <div className="absolute inset-0 bg-astral-dark/40 flex items-center justify-center">
                    <Lock className="w-3 h-3 text-white drop-shadow-md" />
                  </div>
                )}
              </motion.div>
            ))}
            {!hasPremium && (
              <div onClick={() => setIsPremiumModalOpen(true)} className="w-16 h-16 flex-shrink-0 flex items-center justify-center rounded-full border border-dashed border-white/20 text-[9px] uppercase text-center text-gray-500 font-medium cursor-pointer hover:bg-white/5 transition-colors">
                {t('feed.unlock', 'Unlock')}
              </div>
            )}
          </div>
        </section>
      )}

      <section className="px-4">
        {!showOnlyLiked && (
          <div className="flex gap-2 p-1 bg-white/5 rounded-full mb-6 w-full mt-4">
            <button onClick={() => setFeedType('social')} className={`flex-1 text-sm font-medium py-2 rounded-full transition-all ${feedType === 'social' ? 'bg-mystic-purple text-white shadow-md' : 'text-gray-400 hover:text-white'}`}>{t('feed.social', 'Social')}</button>
            <button onClick={() => setFeedType('matches')} className={`flex-1 text-sm font-medium py-2 rounded-full transition-all ${feedType === 'matches' ? 'bg-mystic-purple text-white shadow-md' : 'text-gray-400 hover:text-white'}`}>{t('feed.matches_tab', 'Matches')}</button>
          </div>
        )}
        
        {showOnlyLiked && matches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <MessageCircle className="w-16 h-16 text-white/10 mb-4" />
            <h3 className="text-xl font-display font-bold mb-2">{t("feed.noChats", "No Active Conversations")}</h3>
            <p className="text-gray-400 text-sm max-w-[250px]">{t('feed.empty', "The cosmos haven't whispered any messages yet. Start a chat from the Discover page.")}</p>
            <button onClick={() => navigate('/matches')} className="mt-8 bg-white/10 hover:bg-white/20 text-white font-medium py-2 px-6 rounded-full transition-colors">
              {t('feed.btn', 'Discover Matches')}
            </button>
          </div>
        ) : (
        <div className="space-y-6">
          <AnimatePresence>
            {!showOnlyLiked && feedType === 'social' && (
              <>
                <motion.div className="bg-[#1a1a24] rounded-2xl p-4 border border-white/5 shadow-md mb-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-mystic-purple/20 flex items-center justify-center font-bold text-mystic-purple border border-mystic-purple/30">M</div>
                    <div>
                      <h4 className="font-bold text-sm">Mystic Luna</h4>
                      <p className="text-[10px] text-gray-400">{t('feed.post1Time', '12 mins ago • California')}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-300 mb-3">{t('feed.post1Text', 'The lunar eclipse tonight is going to heavily influence our communication sectors. Make sure to ground yourself today! 🌕✨')}</p>
                  <div className="rounded-xl overflow-hidden h-40 bg-black mb-3">
                    <img src="https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=500&q=70" alt="Post" className="w-full h-full object-cover opacity-80" loading="lazy" />
                  </div>
                  <div className="flex gap-4 text-gray-400 text-xs font-semibold">
                    <button className="flex items-center gap-1.5 hover:text-mystic-purple transition-colors"><Flame className="w-4 h-4" /> 142</button>
                    <button className="flex items-center gap-1.5 hover:text-mystic-purple transition-colors"><MessageCircle className="w-4 h-4" /> 28</button>
                  </div>
                </motion.div>
                
                <motion.div className="bg-[#1a1a24] rounded-2xl p-4 border border-white/5 shadow-md mt-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-cosmic-gold/20 flex items-center justify-center font-bold text-cosmic-gold border border-cosmic-gold/30">K</div>
                    <div>
                      <h4 className="font-bold text-sm">Kai</h4>
                      <p className="text-[10px] text-gray-400">{t('feed.post2Time', '1 hour ago • New York')}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-300 mb-3">{t('feed.post2Text', 'Anyone else feeling the retrograde deeply or is it just me? Could use some matcha and good vibes. 🍵')}</p>
                  <div className="flex gap-4 text-gray-400 text-xs font-semibold">
                    <button className="flex items-center gap-1.5 hover:text-cosmic-gold transition-colors"><Flame className="w-4 h-4" /> 55</button>
                    <button className="flex items-center gap-1.5 hover:text-cosmic-gold transition-colors"><MessageCircle className="w-4 h-4" /> 12</button>
                  </div>
                </motion.div>
              </>
            )}

            {(showOnlyLiked || feedType === 'matches') && matches.map((match, i) => (
              <MatchCard 
                key={match.id}
                match={match}
                delay={i * 0.1}
                getLocationString={getLocation}
                onSelectProfile={(m) => setSelectedProfile(m)}
                onChatClick={(id) => navigate(`/chat/${id}`)}
              />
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
                <h3 className="font-display text-xl font-bold">{t("feed.filters", "Astral Filters")}</h3>
                <button onClick={() => setIsFilterModalOpen(false)} className="p-2 bg-white/5 rounded-full"><X className="w-4 h-4" /></button>
             </div>
             
             <div className="space-y-6">
               <div>
                 <label className="text-xs text-gray-400 uppercase font-semibold">{t("feed.minCompatibility", "Minimum Compatibility")}</label>
                 <input type="range" className="w-full accent-mystic-purple mt-2" />
               </div>
               <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{t("feed.ageRange", "Age Range")}</label>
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
                 <label className="text-xs text-gray-400 uppercase font-semibold">{t("feed.sunSign", "Sun Sign Preference")}</label>
                 <select className="w-full mt-2 bg-[#1a1a24] border border-white/10 rounded-xl p-3 text-white appearance-none">
                   <option>{t("feed.anySign", "Any Sign")}</option>
                   <option>{t('feed.fireSigns', 'Fire Signs (Aries, Leo, Sag)')}</option>
                   <option>{t('feed.waterSigns', 'Water Signs (Cancer, Scorpio, Pisces)')}</option>
                   <option>{t('feed.earthSigns', 'Earth Signs (Taurus, Virgo, Capricorn)')}</option>
                   <option>{t('feed.airSigns', 'Air Signs (Gemini, Libra, Aquarius)')}</option>
                 </select>
               </div>
             </div>
             <button onClick={() => setIsFilterModalOpen(false)} className="w-full mt-8 bg-mystic-purple text-white font-medium py-3.5 rounded-xl shadow-[0_0_20px_rgba(157,78,221,0.3)]">
               {t('feed.apply', "Apply Cosmic Filter")}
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
                <h2 className="font-display font-bold text-2xl mb-2 text-transparent bg-clip-text bg-gradient-to-br from-cosmic-gold to-white relative">{t("premium.title", "Astral Premium")}</h2>
                <p className="text-gray-300 text-sm mb-6 max-w-[280px] mx-auto">{t("premium.desc", "Unlock your secret admirers, get infinite daily tarots, and see advanced planetary transits.")}</p>
              </div>

              <div className="flex flex-col gap-3 px-6 pb-8">
                 {/* Free Tier */}
                 <div className="bg-white/5 border border-white/10 p-4 rounded-2xl relative">
                    <h3 className="font-display font-bold text-lg">{t("premium.mortal", "Mortal Tier")}</h3>
                    <p className="text-xs text-gray-400 mt-1">{t("premium.basic", "Basic cosmic alignments")}</p>
                    <div className="mt-4 space-y-2">
                       <p className="text-xs text-gray-300 flex items-center gap-2"><span className="text-emerald-400">✓</span> {t("premium.feat.matches", "3 Matches per day")}</p>
                       <p className="text-xs text-gray-300 flex items-center gap-2"><span className="text-emerald-400">✓</span> {t("premium.feat.horoscopes", "Daily Horoscopes")}</p>
                       <p className="text-xs text-gray-500 flex items-center gap-2"><span>✕</span> {t("premium.feat.hidden", "Hidden Admirers")}</p>
                    </div>
                    <div className="mt-4 text-right">
                       <span className="font-bold text-lg">{t("premium.free", "Free")}</span>
                    </div>
                 </div>

                 {/* Premium Tier */}
                 <div className="bg-mystic-purple/10 border border-mystic-purple/50 p-4 rounded-2xl relative shadow-[0_0_20px_rgba(157,78,221,0.15)]">
                    <div className="absolute top-0 right-0 bg-mystic-purple text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl uppercase tracking-widest">{t("premium.popular", "Most Popular")}</div>
                    <h3 className="font-display font-bold text-lg text-mystic-purple">{t("premium.cosmic", "Cosmic Tier")}</h3>
                    <p className="text-xs text-gray-400 mt-1">{t("premium.cosmicDesc", "Unlock the universe's full potential")}</p>
                    <div className="mt-4 space-y-2">
                       <p className="text-xs text-gray-200 flex items-center gap-2"><span className="text-cosmic-gold font-bold">✓</span> {t("premium.feat.infinite", "Infinite Matches")}</p>
                       <p className="text-xs text-gray-200 flex items-center gap-2"><span className="text-cosmic-gold font-bold">✓</span> {t("premium.feat.seeLikes", "See Who Likes You")}</p>
                       <p className="text-xs text-gray-200 flex items-center gap-2"><span className="text-cosmic-gold font-bold">✓</span> {t("premium.feat.advanced", "Advanced Transit Charts")}</p>
                    </div>
                    <div className="mt-4 flex justify-between items-end">
                       <div className="text-left">
                         <p className="text-[10px] text-gray-400 line-through">{t("premium.price.old", "$19.99/mo")}</p>
                         <p className="font-bold text-2xl text-cosmic-gold">{t("premium.price.new", "$9.99")}<span className="text-xs text-gray-400 font-normal">{t("premium.price.mo", "/mo")}</span></p>
                       </div>
                       <button 
                        onClick={() => {
                          setHasPremium(true);
                          setIsPremiumModalOpen(false);
                        }}
                        className="bg-gradient-to-r from-cosmic-gold to-mystic-purple text-white font-bold text-xs uppercase tracking-widest py-2 px-4 rounded-xl hover:scale-105 transition-transform"
                       >
                         {t('premium.upgrade', "Upgrade Now")}
                       </button>
                    </div>
                 </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <ProfileModal profile={selectedProfile as any} isOpen={!!selectedProfile} onClose={() => setSelectedProfile(null)} />

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
