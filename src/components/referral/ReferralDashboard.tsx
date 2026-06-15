import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Sparkles, Copy, CheckCircle, Share2, Globe, ArrowLeft } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import SocialBountyDisplay from './SocialBountyDisplay';
import LanguageDropdown from '../ui/LanguageDropdown';

export default function ReferralDashboard() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  // Mock checking userId as referral code basis
  const userId = localStorage.getItem('astralUserId') || 'guest';
  const shortCode = userId.slice(0, 8);

  const getBaseUrl = () => window.location.origin;

  const links = [
    {
      id: 'standard',
      name: t('referral.standardName', 'Standard Invite'),
      desc: t('referral.standardDesc', 'Directs friends to the basic registration page.'),
      url: `${getBaseUrl()}/invite/${shortCode}`
    },
    {
      id: 'chat',
      name: t('referral.chatName', 'Deep AI Chat Invite'),
      desc: t('referral.chatDesc', 'A mysterious interactive psychology chat that hooks them before signup.'),
      url: `${getBaseUrl()}/invite/chat/${shortCode}`
    },
    {
      id: 'celebrity',
      name: t('referral.celebrityName', 'Celebrity Match Invite'),
      desc: t('referral.celebrityDesc', 'Calculates their cosmic celebrity match, then invites them to join.'),
      url: `${getBaseUrl()}/invite/celebrity/${shortCode}`
    }
  ];

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedLink(url);
    setTimeout(() => setCopiedLink(null), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-black text-white p-6 overflow-y-auto">
      <div className="flex flex-col mb-8">
        <div className="w-full mb-2" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', direction: 'ltr' }}>
          <LanguageDropdown />
          <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        <h1 className="text-2xl font-display font-bold">
          {t('referral.title', 'Cosmic Connections')}
        </h1>
      </div>

      <div className="bg-mystic-purple/10 border border-mystic-purple/20 rounded-2xl p-6 mb-8 text-center">
        <Sparkles className="w-8 h-8 text-cosmic-gold mx-auto mb-3" />
        <h2 className="text-lg font-bold mb-2">
          {t('referral.rewardTitle', 'Invite friends, earn Stardust')}
        </h2>
        <p className="text-sm text-gray-300 font-serif mb-4">
          {t('referral.rewardText', 'For every friend that joins your constellation, you receive +5 Stardust, and they receive an extra +2 Stardust starting bonus.')}
        </p>
        <div className="flex justify-center gap-4 text-xs font-bold uppercase tracking-widest text-cosmic-gold bg-black/40 py-2 px-4 rounded-xl inline-flex mb-3">
          <span>{t('referral.youGet', 'You: +5 SD')}</span>
          <span className="w-1 h-1 bg-white/20 rounded-full self-center"></span>
          <span>{t('referral.friendGet', 'Friend: +2 SD')}</span>
        </div>
        <p className="text-[11px] text-gray-500 font-sans mt-2">
           {t('referral.affiliateBonus', '* Affiliate Bonus: Plus receive an ongoing 5% cosmic commission for any future purchases your referred soul makes.')}
        </p>
      </div>

      <h3 className="font-bold text-gray-300 mb-4">{t('referral.yourLinks', 'Your Invitation Portals')}</h3>

      <div className="space-y-4">
        {links.map((link) => (
          <motion.div 
            key={link.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#1a1a24] border border-white/5 p-4 rounded-2xl"
          >
            <div className="flex justify-between items-start mb-2">
              <div>
                <h4 className="font-bold text-sm text-white mb-1 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-mystic-purple" />
                  {link.name}
                </h4>
                <p className="text-xs text-gray-400 font-serif leading-tight">{link.desc}</p>
              </div>
            </div>
            
            <div className="mt-4 flex flex-col gap-2">
              <div className="bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-400 font-mono truncate">
                {link.url}
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => copyToClipboard(link.url)}
                  className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white text-xs font-bold py-2 rounded-xl transition-colors"
                >
                  {copiedLink === link.url ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  {copiedLink === link.url ? t('referral.copied', 'Copied!') : t('referral.copy', 'Copy Link')}
                </button>
                <button 
                  onClick={() => {
                     if (navigator.share) {
                        navigator.share({ title: link.name, url: link.url });
                     } else {
                        copyToClipboard(link.url);
                     }
                  }}
                  className="flex items-center justify-center bg-mystic-purple/20 hover:bg-mystic-purple/30 text-mystic-purple text-xs font-bold px-4 py-2 rounded-xl transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      
      <SocialBountyDisplay />
      
    </div>
  );
}
