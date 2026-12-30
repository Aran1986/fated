import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, Trash2, X, Heart, UserPlus, Gift, AlertTriangle, BellOff, Search, Eraser, Image as ImageIcon, Share2, Ban } from 'lucide-react';
import Button from '../ui/Button';
import { useLanguage } from '../../contexts/LanguageContext';

export interface ChatOptionsDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  profileName: string;
  onViewProfile?: () => void;
  onClearHistory?: () => void;
  onNotify?: (msg: string) => void;
}

export default function ChatOptionsDropdown({
  isOpen,
  onClose,
  profileName,
  onViewProfile,
  onClearHistory,
  onNotify,
}: ChatOptionsDropdownProps) {
  const [reportMode, setReportMode] = useState(false);
  const [reportReason, setReportReason] = useState("");

  const { t } = useLanguage();

  if (!isOpen) return null;

  const handleClose = () => {
    setReportMode(false);
    onClose();
  };

  const notify = (msg: string) => {
    if (onNotify) onNotify(msg);
  };

  const menuGroups = [
    {
      title: t('chat.conversation', "Conversation"),
      items: [
        { icon: <Search className="w-4 h-4" />, label: t('chat.searchInChat', "Search in Chat"), action: () => notify(t('chat.searchSoon', "Chat search coming soon.")) },
        { icon: <BellOff className="w-4 h-4" />, label: t('chat.muteNotifications', "Mute Notifications"), action: () => notify(t('chat.muted', "Notifications muted for this chat.")) },
        { icon: <ImageIcon className="w-4 h-4" />, label: t('chat.chatWallpaper', "Chat Wallpaper"), action: () => notify(t('chat.wallpaperSoon', "Custom wallpapers coming soon.")) },
      ]
    },
    {
      title: t('chat.actions', "Actions"),
      items: [
        { icon: <UserPlus className="w-4 h-4" />, label: t('chat.viewProfile', `View ${profileName}'s Profile`).replace('{name}', profileName), action: () => onViewProfile?.() },
        { icon: <Share2 className="w-4 h-4" />, label: t('chat.shareContact', "Share Contact"), action: () => { navigator.clipboard?.writeText(window.location.href).catch(() => {}); notify(t('chat.contactCopied', "Chat link copied!")); } },
        { icon: <Gift className="w-4 h-4 text-cosmic-gold" />, label: t('chat.sendCosmicGift', "Send Cosmic Gift"), action: () => notify(t('chat.giftSoon', "Cosmic gifts coming soon.")) },
      ]
    },
    {
      title: t('chat.dangerZone', "Danger Zone"),
      items: [
        { icon: <Eraser className="w-4 h-4 text-orange-400" />, label: t('chat.clearHistory', "Clear Chat History"), action: () => onClearHistory?.(), danger: true },
        { icon: <Ban className="w-4 h-4 text-red-400" />, label: t('chat.block', `Block ${profileName}`).replace('{name}', profileName), action: () => notify(t('chat.blocked', `${profileName} has been blocked.`).replace('{name}', profileName)), danger: true },
        { icon: <AlertTriangle className="w-4 h-4 text-red-500" />, label: t('chat.reportUser', "Report User"), action: () => setReportMode(true), danger: true },
      ]
    }
  ];

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 sm:p-0"
        onClick={handleClose}
      >
        <motion.div 
          initial={{ y: "100%", opacity: 0 }} 
          animate={{ y: 0, opacity: 1 }} 
          exit={{ y: "100%", opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="bg-astral-dark border border-white/10 w-full max-w-md mx-auto rounded-3xl overflow-hidden pb-safe shadow-2xl flex flex-col max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center p-5 border-b border-white/5 sticky top-0 bg-astral-dark/95 backdrop-blur-md z-10 shrink-0">
            <h3 className="font-display font-bold text-lg text-white">
              {reportMode ? t('chat.reportUser', "Report User") : t('chat.optionsFor', `Options for ${profileName}`).replace('{name}', profileName)}
            </h3>
            <button onClick={handleClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
              <X className="w-4 h-4 text-gray-300" />
            </button>
          </div>
          
          <div className="p-4 overflow-y-auto flex-1 hide-scrollbar">
            {!reportMode ? (
              <AnimatePresence mode="wait">
                <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="space-y-6">
                  {menuGroups.map((group, idx) => (
                    <div key={idx}>
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 px-2">{group.title}</h4>
                      <div className="bg-[#1a1a24] rounded-2xl border border-white/5 overflow-hidden">
                        {group.items.map((item, itemIdx) => (
                          <button
                            key={itemIdx}
                            onClick={() => {
                              item.action();
                              if (!item.label.includes('Report') && !item.label.includes('گزارش')) handleClose();
                            }}
                            className={`w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-colors text-left ${itemIdx !== group.items.length - 1 ? 'border-b border-white/5' : ''}`}
                          >
                            <span className={item.danger ? 'text-red-400' : 'text-gray-300'}>{item.icon}</span>
                            <span className={`font-medium text-sm ${item.danger ? 'text-red-400' : 'text-gray-200'}`}>{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            ) : (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col gap-4 py-2">
                <div className="flex items-start gap-3 bg-red-500/10 p-4 rounded-xl border border-red-500/20">
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-100 leading-relaxed">
                    {t('chat.report.sure', "Are you sure you want to report this user? This action will permanently block them from contacting you and notify our moderation team.")}
                  </p>
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">{t('chat.report.reason', "Reason for reporting")}</label>
                  <select 
                    className="w-full bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-red-500/50 appearance-none text-sm transition-colors"
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                  >
                    <option value="" disabled>{t('chat.report.selectReason', "Select a reason...")}</option>
                    <option value="spam">{t('report.spam', "Spam / Bots / Solicitation")}</option>
                    <option value="harassment">{t('report.harassment', "Harassment / Bullying / Abuse")}</option>
                    <option value="inappropriate">{t('report.inappropriate', "Inappropriate Content / Nudity")}</option>
                    <option value="scam">{t('report.scam', "Scam / Phishing / Fraud")}</option>
                    <option value="underage">{t("report.underage", "Underage User")}</option>
                    <option value="other">{t("report.other", "Other")}</option>
                  </select>
                </div>

                <div className="flex gap-3 w-full mt-4">
                   <Button variant="ghost" fullWidth onClick={() => setReportMode(false)}>
                     {t('chat.report.cancel', "Cancel")}
                   </Button>
                   <Button 
                    variant="danger" 
                    fullWidth
                    disabled={!reportReason}
                    onClick={() => { notify(t('chat.reportSubmitted', `Report submitted (${reportReason}).`)); handleClose(); }} 
                   >
                     {t('chat.report.submit', "Submit Report")}
                   </Button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
