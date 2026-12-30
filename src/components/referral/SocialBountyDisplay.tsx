import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Youtube, Instagram, Twitter, Facebook, Link2, Sparkles, AlertCircle, CheckCircle } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function SocialBountyDisplay() {
  const { t } = useLanguage();
  const [url, setUrl] = useState("");
  const [statusMsg, setStatusMsg] = useState<{type: 'error'|'success', text: string} | null>(null);
  const [bounties, setBounties] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const userId = localStorage.getItem('astralUserId') || 'guest_user';

  useEffect(() => {
    fetchBounties();
  }, []);

  const fetchBounties = async () => {
    try {
      const res = await fetch(`/api/bounties/${userId}`);
      const data = await res.json();
      if (data.bounties) setBounties(data.bounties);
    } catch(e) {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setIsLoading(true);
    setStatusMsg(null);

    try {
      const res = await fetch('/api/bounties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, url })
      });
      const data = await res.json();
      
      if (!res.ok) {
        setStatusMsg({ type: 'error', text: data.error || 'Failed to submit url' });
      } else {
        setStatusMsg({ type: 'success', text: 'URL submitted successfully! Awaiting cosmic review.' });
        setUrl("");
        fetchBounties();
      }
    } catch (e) {
      setStatusMsg({ type: 'error', text: 'Network error.' });
    }
    setIsLoading(false);
  };

  const getIcon = (type: string) => {
    if (type === 'youtube_video') return <Youtube className="w-5 h-5 text-red-500" />;
    if (type.includes('ig_') || type.includes('social_post')) return <Instagram className="w-5 h-5 text-pink-500" />;
    return <Link2 className="w-5 h-5 text-gray-400" />;
  };

  return (
    <div className="bg-[#1a1a24] border border-white/5 rounded-3xl p-6 mt-8">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-cosmic-gold" />
        <h3 className="text-lg font-bold font-display text-white">{t('referral.bountyTitle', 'Cosmic Content Bounties')}</h3>
      </div>
      
      <p className="text-xs text-gray-400 leading-relaxed mb-6 font-serif">
        {t('referral.bountyDesc', 'Share your review on social platforms to earn immense Stardust!')}
        <br/><br/>
        <span className="font-sans">
        <strong className="text-cosmic-gold">{t('bounty.ytReview', 'YouTube Review Video:')}</strong> +100 {t('tx.stardust', 'Stardust')}<br/>
        <strong className="text-pink-400">{t('bounty.instaX', 'Instagram/TikTok/X Post:')}</strong> +20 {t('tx.stardust', 'Stardust')}<br/>
        <strong className="text-orange-400">{t('bounty.stroryOut', 'Instagram Story / Reddit Post:')}</strong> +2 {t('tx.stardust', 'Stardust')} {t('bounty.maxEach', '(Max 3 each)')}
        </span>
      </p>

      <div className="mb-6">
        <h4 className="text-[10px] uppercase font-bold text-gray-500 tracking-widest mb-2">{t("bounty.submitLink", "Submit Link")}</h4>
        <form onSubmit={handleSubmit} className="flex gap-2 relative">
          <input 
            type="url" 
            placeholder="https://..."
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="flex-1 bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-mystic-purple/50"
          />
          <button 
            type="submit" 
            disabled={isLoading}
            className="bg-white/10 hover:bg-white/20 text-white font-bold py-3 px-6 rounded-xl transition-colors disabled:opacity-50"
          >
            {isLoading ? '...' : 'Submit'}
          </button>
        </form>
        {statusMsg && (
          <div className={`mt-3 text-xs flex items-center gap-2 ${statusMsg.type === 'error' ? 'text-red-400' : 'text-green-400'}`}>
             {statusMsg.type === 'error' ? <AlertCircle className="w-4 h-4"/> : <CheckCircle className="w-4 h-4"/>}
             {statusMsg.text}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h4 className="text-[10px] uppercase font-bold text-gray-500 tracking-widest mb-2">{t("bounty.yourSubmissions", "Your Submissions")}</h4>
        {bounties.length === 0 ? (
           <div className="text-xs text-gray-600 font-serif">{t('bounty.noneYet', 'No submissions yet.')}</div>
        ) : (
          bounties.map((b) => (
            <motion.div key={b.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-between bg-black/30 p-3 rounded-xl border border-white/5">
              <div className="flex items-center gap-3">
                 {getIcon(b.type)}
                 <div>
                    <div className="text-xs text-white truncate max-w-[150px] sm:max-w-[200px]">{b.url}</div>
                    <div className="text-[10px] text-gray-500 capitalize">{b.type.replace('_', ' ')} • +{b.reward} SD</div>
                 </div>
              </div>
              <div className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded-md">
                 {b.status === 'pending' && <span className="text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded-lg">{t("bounty.pending", "Pending Review")}</span>}
                 {b.status === 'approved' && <span className="text-green-500 bg-green-500/10 px-2 py-1 rounded-lg">{t('bounty.approvedShort', 'Approved ✓')}</span>}
                 {b.status === 'rejected' && <span className="text-red-500 bg-red-500/10 px-2 py-1 rounded-lg">{t("bounty.rejected", "Rejected")}</span>}
              </div>
            </motion.div>
          ))
        )}
      </div>

    </div>
  );
}
