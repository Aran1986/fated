import React, { useState, useEffect } from 'react';
import { ArrowLeft, Bell, Wallet, ShieldClose, HelpCircle, LogOut, Network, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import PrivacyToggles from './PrivacyToggles';
import { requestNotificationPermission } from '../../utils/notifications';
import LanguageDropdown from '../ui/LanguageDropdown';

export default function SettingsScreen() {
  const { t, locale } = useLanguage();
  const isFa = locale.startsWith('fa');
  const navigate = useNavigate();
  const [notifState, setNotifState] = useState<string>('');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [infoModal, setInfoModal] = useState<'help' | 'safety' | null>(null);

  useEffect(() => {
    if ('Notification' in window) {
      setNotifState(Notification.permission);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('astralUserId');
    navigate('/auth');
  };

  const handleNotificationRequest = async () => {
    const granted = await requestNotificationPermission();
    setNotifState(granted ? 'granted' : 'denied');
    setStatusNotice(
      granted
        ? t('notif.enabled', 'Notifications enabled against the cosmic background.')
        : (isFa ? 'دسترسی اعلان‌ها مسدود یا رد شد.' : 'Notification permission was denied or unavailable.')
    );
    setTimeout(() => setStatusNotice(null), 3500);
  };

  const NavItem = ({ label, icon: Icon, onClick, danger = false, rightText }: any) => (
    <button onClick={onClick} className={`w-full flex items-center justify-between p-4 bg-[#1a1a24] border border-white/5 rounded-2xl transition-colors ${danger ? 'hover:bg-red-500/10 hover:border-red-500/30' : 'hover:bg-white/5'}`}>
      <div className="flex gap-3 items-center">
        <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${danger ? 'bg-red-500/10 text-red-500' : 'bg-white/5 text-gray-400'}`}>
           <Icon className="w-5 h-5" />
        </div>
        <span className={`text-sm font-bold ${danger ? 'text-red-400' : 'text-gray-200'}`}>{label}</span>
      </div>
      <div className="flex items-center gap-2">
        {rightText && <span className="text-[10px] uppercase font-bold text-mystic-purple bg-mystic-purple/10 px-2 py-1 rounded-full">{rightText}</span>}
        <ArrowLeft className={`w-4 h-4 rotate-180 ${danger ? 'text-red-500/50' : 'text-gray-600'}`} />
      </div>
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col p-6 space-y-6 pb-24 relative overflow-y-auto w-full">
      <div className="absolute top-0 right-0 w-64 h-64 bg-mystic-purple/10 blur-[100px] pointer-events-none rounded-full" />
      
      <div className="relative z-10 w-full max-w-2xl mx-auto">
        <div className="w-full mb-4" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', direction: 'ltr' }}>
          <LanguageDropdown />
          <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <h1 className="font-display font-bold text-2xl mb-1">{t('settings.title', 'Settings')}</h1>
        <p className="text-xs text-gray-400 mb-6 font-serif">{t('settings.subtitle', 'Configure your constellation parameters.')}</p>

        {statusNotice && (
          <div className="mb-6 p-3 rounded-xl bg-mystic-purple/15 border border-mystic-purple/30 text-xs text-purple-100 text-center">
            {statusNotice}
          </div>
        )}

        {/* Global Settings */}
        <div className="space-y-4 mb-8">
           <h3 className="font-semibold text-gray-300 uppercase tracking-widest text-xs mb-2 pl-2">
             {t('settings.general', 'General')}
           </h3>
           <div className="space-y-2">
              <NavItem onClick={() => navigate('/referrals')} label={t('referral.title', 'Cosmic Connections')} icon={Network} />
              <NavItem onClick={() => navigate('/wallet')} label={t('settings.wallet', 'Vessel Wallet')} icon={Wallet} />
              <NavItem onClick={handleNotificationRequest} label={t('settings.notifications', 'Notifications')} icon={Bell} rightText={notifState === 'granted' ? t('settings.on', 'ON') : ''} />
           </div>
        </div>

        {/* Privacy */}
        <PrivacyToggles />

        {/* Support & Legal */}
        <div className="space-y-4 mb-10">
           <h3 className="font-semibold text-gray-300 uppercase tracking-widest text-xs mb-2 pl-2">
             {t('settings.support', 'Support & Legal')}
           </h3>
           <div className="space-y-2">
              <NavItem onClick={() => setInfoModal('help')} label={t('settings.help', 'Help Center')} icon={HelpCircle} />
              <NavItem onClick={() => setInfoModal('safety')} label={t('settings.safety', 'Safety Guidelines')} icon={ShieldClose} />
           </div>
        </div>

        {/* Danger Zone */}
        <div className="space-y-2 pb-8">
           <NavItem danger label={t('settings.logout', 'Log Out')} icon={LogOut} onClick={handleLogout} />
        </div>
      </div>

      {infoModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="w-full max-w-md bg-[#1a1a24] border border-white/10 rounded-3xl p-6 space-y-4 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setInfoModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/5 text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <h2 className="font-display font-bold text-lg text-white">
              {infoModal === 'help'
                ? t('settings.help', 'Help Center')
                : t('settings.safety', 'Safety Guidelines')}
            </h2>
            {infoModal === 'help' ? (
              <div className="space-y-3 text-xs text-gray-300 leading-relaxed">
                <p>{isFa ? '• چارت و اوراکل: اولین پیام به اوراکل رایگان است و پیام‌های بعدی ۱ استاردست مصرف می‌کنند.' : '• Chart & Oracle: Your first Oracle message is free; follow-up messages use 1 Stardust.'}</p>
                <p>{isFa ? '• سازگاری کراش: می‌توانید نام افراد یا تاریخ تولد را وارد کنید تا درصد هماهنگی نجومی محاسبه شود.' : '• Crush Compatibility: Enter a name or birth date to calculate your astrological synastry score.'}</p>
                <p>{isFa ? '• کسب استاردست: از بخش کیف پول (ماموریت روزانه) یا دعوت دوستان می‌توانید اعتبار رایگان بگیرید.' : '• Earn Stardust: Use the daily quest in Wallet or invite friends via Referrals for bonus Stardust.'}</p>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-gray-300 leading-relaxed">
                <p>{isFa ? '• با احترام ارتباط برقرار کنید و اطلاعات حساس شخصی را با افراد ناشناس به اشتراک نگذارید.' : '• Communicate respectfully and avoid sharing sensitive personal details with strangers.'}</p>
                <p>{isFa ? '• سیستم ۳مرحله‌ای پاسخگویی در بخش کشف کنید شامل پرچم قرمز، بایکوت و گزارش به مدیر است که هرکدام نیاز به دلیل مکتوب دارند.' : '• Discover uses a 3-step accountability flow: Red Flag → Boycott → Report, each requiring a written reason.'}</p>
                <p>{isFa ? '• می‌توانید در تنظیمات حریم خصوصی، نمایش فاصله و وضعیت آنلاین خود را کنترل کنید.' : '• Use Privacy toggles in Settings to control your visibility, distance, and active status.'}</p>
              </div>
            )}
            <button
              onClick={() => setInfoModal(null)}
              className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors"
            >
              {isFa ? 'بستن' : 'Close'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
