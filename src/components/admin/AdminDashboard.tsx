import { useLanguage } from '../../contexts/LanguageContext';
import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, Check, X, Link2, Youtube, Instagram, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import LanguageDropdown from '../ui/LanguageDropdown';

export default function AdminDashboard() {
  const { t } = useLanguage();

  const [bounties, setBounties] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBounties();
    fetchReports();
  }, []);

  const fetchBounties = async () => {
    try {
      const res = await fetch('/api/admin/bounties');
      const data = await res.json();
      if (data.bounties) setBounties(data.bounties);
    } catch(e) {}
  };

  const fetchReports = async () => {
    try {
      const res = await fetch('/api/feed/reports');
      const data = await res.json();
      if (data.reports) setReports(data.reports);
    } catch(e) {}
  };

  const processBounty = async (id: string, action: 'approve' | 'reject') => {
    try {
      await fetch(`/api/admin/bounties/${id}/${action}`, { method: 'POST' });
      fetchBounties();
    } catch (e) {}
  };

  const pendingBounties = bounties.filter(b => b.status === 'pending');
  const processedBounties = bounties.filter(b => b.status !== 'pending');

  const getIcon = (type: string) => {
    if (type === 'youtube_video') return <Youtube className="w-5 h-5 text-red-500" />;
    if (type.includes('ig_') || type.includes('social_post')) return <Instagram className="w-5 h-5 text-pink-500" />;
    return <Link2 className="w-5 h-5 text-gray-400" />;
  };

  return (
    <div className="flex flex-col h-full bg-black text-white p-6 overflow-y-auto w-full max-w-2xl mx-auto">
      <div className="flex flex-col mb-8">
        <div className="w-full mb-2" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', direction: 'ltr' }}>
          <LanguageDropdown />
          <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        <h1 className="text-2xl font-display font-bold flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-red-500" />
          Admin Ops Center
        </h1>
      </div>

      <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl mb-8">
         <h2 className="text-red-400 font-bold mb-1">{t("admin.manualVerify", "Manual Verification Queue")}</h2>
         <p className="text-xs text-red-300">
           Review social media promotional links submitted by users. Ensure the content meets guidelines before approving.
         </p>
      </div>

      <h3 className="font-bold text-gray-300 mb-4">{t('admin.pendingTitle', 'Pending Requests')} ({pendingBounties.length})</h3>
      <div className="space-y-4 mb-8">
         {pendingBounties.length === 0 ? (
           <div className="text-gray-500 text-sm italic">{t('admin.noPending', 'No pending requests right now.')}</div>
         ) : (
           pendingBounties.map(b => (
             <div key={b.id} className="bg-[#1a1a24] border border-white/10 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-start gap-3">
                   <div className="mt-1">{getIcon(b.type)}</div>
                   <div>
                      <div className="text-xs text-gray-400 font-mono mb-1 w-full break-all">{b.url}</div>
                      <div className="text-[10px] uppercase font-bold text-gray-500">
                         Type: <span className="text-white">{b.type.replace('_', ' ')}</span> &nbsp;|&nbsp; 
                         Reward: <span className="text-cosmic-gold">+{b.reward} SD</span>
                      </div>
                      <div className="text-[9px] text-gray-600 mt-1">{t('admin.userLabel', 'User:')} {b.userId}</div>
                   </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                   <button onClick={() => processBounty(b.id, 'approve')} className="flex-1 sm:flex-none flex items-center justify-center gap-1 bg-green-500/20 hover:bg-green-500/30 text-green-400 text-xs font-bold py-2 px-4 rounded-xl transition-colors">
                      <Check className="w-4 h-4"/> {t('admin.approve', 'Approve')}
                   </button>
                   <button onClick={() => processBounty(b.id, 'reject')} className="flex-1 sm:flex-none flex items-center justify-center gap-1 bg-red-500/20 hover:bg-red-500/30 text-red-400 text-xs font-bold py-2 px-4 rounded-xl transition-colors">
                      <X className="w-4 h-4"/> {t('admin.reject', 'Reject')}
                   </button>
                </div>
             </div>
           ))
         )}
      </div>

      <h3 className="font-bold text-gray-300 mb-4">Community Moderation Reports ({reports.length})</h3>
      <div className="space-y-3 mb-8">
        {reports.length === 0 ? (
          <div className="text-gray-500 text-sm italic">No community reports submitted yet.</div>
        ) : (
          reports.map((rep) => (
            <div key={rep.id} className="bg-[#1a1a24] border border-rose-500/30 p-4 rounded-2xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-rose-400">Author: {rep.authorName}</span>
                <span className="text-gray-400">Reporter: {rep.reporterName}</span>
              </div>
              <p className="text-xs text-gray-300 italic">Post: "{rep.postPreview}"</p>
              <div className="text-xs text-rose-200 bg-rose-500/10 p-2.5 rounded-xl">
                <span className="font-bold">Report Reason: </span>{rep.reason}
              </div>
              {rep.boycottReason && (
                <div className="text-[11px] text-gray-400">
                  <span className="font-semibold">Boycott Reason: </span>{rep.boycottReason}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <h3 className="font-bold text-gray-300 mb-4">{t("admin.recentlyProcessed", "Recently Processed")}</h3>
      <div className="space-y-2 opacity-50">
         {processedBounties.slice(-10).reverse().map(b => (
           <div key={b.id} className="bg-black/50 border border-white/5 p-3 rounded-xl flex items-center justify-between">
              <div className="text-xs text-gray-400 truncate max-w-[200px]">{b.url}</div>
              <div className="text-[10px] font-bold uppercase">
                 {b.status === 'approved' ? <span className="text-green-500">{t("admin.approved", "Approved")}</span> : <span className="text-red-500">Rejected</span>}
              </div>
           </div>
         ))}
      </div>
    </div>
  );
}
