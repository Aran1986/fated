import React, { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, Trash2, X, Heart, UserPlus, Gift, AlertTriangle } from 'lucide-react';

interface ChatOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  profileName: string;
}

export default function ChatOptionsModal({ isOpen, onClose, profileName }: ChatOptionsModalProps) {
  const { t } = useLanguage();
  const [reportMode, setReportMode] = useState(false);
  const [reportReason, setReportReason] = useState("");

  if (!isOpen) return null;

  const handleClose = () => {
    setReportMode(false);
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-end justify-center"
        onClick={handleClose}
      >
        <motion.div 
          initial={{ y: "100%" }} 
          animate={{ y: 0 }} 
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="bg-astral-dark border-t border-white/10 w-full max-w-md mx-auto rounded-t-3xl overflow-hidden pb-10"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center p-5 border-b border-white/5">
            <h3 className="font-display font-bold">{reportMode ? t('chat.reportUser', "Report User") : t('chat.options', "Chat Options")}</h3>
            <button onClick={handleClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10">
              <X className="w-4 h-4 text-gray-300" />
            </button>
          </div>
          
          <div className="p-4 space-y-2">
            {!reportMode ? (
              <AnimatePresence mode="wait">
                <motion.button initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="flex w-full items-center gap-3 p-4 bg-white/5 hover:bg-white/10 transition-colors rounded-xl" onClick={() => { alert(`Followed ${profileName}!`); handleClose(); }}>
                  <UserPlus className="w-5 h-5 text-gray-400" />
                  <span className="font-medium text-white">{t("chat.followUser", "Follow User")}</span>
                </motion.button>
                
                <motion.button initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="flex w-full items-center gap-3 p-4 bg-white/5 hover:bg-white/10 transition-colors rounded-xl" onClick={() => { alert(`Liked ${profileName}'s profile!`); handleClose(); }}>
                  <Heart className="w-5 h-5 text-rose-400" />
                  <span className="font-medium text-white">{t("chat.likeProfile", "Like Profile")}</span>
                </motion.button>

                <motion.button initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="flex w-full items-center gap-3 p-4 bg-white/5 hover:bg-white/10 transition-colors rounded-xl" onClick={() => { alert(`Sent 1 Stardust to ${profileName}!`); handleClose(); }}>
                  <Gift className="w-5 h-5 text-cosmic-gold" />
                  <span className="font-medium text-white">{t("chat.sendGift", "Send Cosmic Gift")}</span>
                </motion.button>

                <div className="my-2 border-t border-white/5"></div>

                <motion.button initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
                  onClick={() => { alert(`Unmatched with ${profileName}.`); handleClose(); }}
                  className="flex w-full items-center gap-3 p-4 bg-white/5 hover:bg-white/10 active:bg-white/20 transition-colors rounded-xl"
                >
                  <Trash2 className="w-5 h-5 text-gray-400" />
                  <span className="font-medium text-white">{t('chat.unmatch', 'Unmatch')} {profileName}</span>
                </motion.button>
                
                <motion.button initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
                  onClick={() => setReportMode(true)}
                  className="flex w-full items-center gap-3 p-4 bg-red-500/10 hover:bg-red-500/20 active:bg-red-500/30 transition-colors border border-red-500/20 rounded-xl"
                >
                  <ShieldAlert className="w-5 h-5 text-red-400" />
                  <span className="font-medium text-red-400">{t('chat.reportBlock', 'Report / Block')}</span>
                </motion.button>
              </AnimatePresence>
            ) : (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col gap-4">
                <div className="flex items-start gap-3 bg-red-500/10 p-4 rounded-xl border border-red-500/20">
                  <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-100">{t('chat.reportConfirmInfo', 'Are you sure you want to report this user? This action will permanently block them from contacting you and notify our moderators.')}</p>
                </div>
                
                <select 
                  className="w-full bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-red-500/50 appearance-none text-sm"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                >
                  <option value="" disabled>{t('report.selectReason', "Select a reason...")}</option>
                  <option value="spam">{t('report.spamBots', "Spam / Bots")}</option>
                  <option value="harassment">{t('report.harassmentBullying', "Harassment / Bullying")}</option>
                  <option value="inappropriate">{t("report.inappropriate", "Inappropriate Content")}</option>
                  <option value="scam">{t('report.scamPhish', "Scam / Phishing")}</option>
                  <option value="other">{t("report.other", "Other")}</option>
                </select>

                <div className="flex gap-2 w-full mt-2">
                   <button onClick={() => setReportMode(false)} className="w-1/2 p-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium text-sm transition-colors">{t("report.cancel", "Cancel")}</button>
                   <button 
                    disabled={!reportReason}
                    onClick={() => { alert(`User reported for ${reportReason}`); handleClose(); }} 
                    className="w-1/2 p-3 rounded-xl bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:hover:bg-red-500 text-white font-medium text-sm transition-colors"
                   >
                     {t('report.submit', "Submit Report")}
                   </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
