import React, { useEffect, useState } from 'react';
import { Sparkles, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import ProfileGalleryEditor from './ProfileGalleryEditor';
import BioEditForm from './BioEditForm';
import ProfileStatistics from './ProfileStatistics';

export default function MyProfileScreen() {
  const { t, locale } = useLanguage();
  const navigate = useNavigate();
  
  const getZodiac = (sign: string) => sign ? t(`zodiac.${sign.toLowerCase()}`, sign) : '';

  const [profile, setProfile] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [saveNotice, setSaveNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    const userId = localStorage.getItem('astralUserId') || 'guest_user';
    
    fetch(`/api/me?userId=${encodeURIComponent(userId)}`)
      .then(res => res.json())
      .then(data => {
        const userObj = data.user || data;
        setProfile(userObj);
        setBio(userObj?.bio || '');
        setPhotos(userObj?.photos || (userObj?.profile_picture_url ? [userObj.profile_picture_url] : []));
      })
      .catch(err => {
        console.error("Failed to load profile", err);
        setProfile({
          id: userId,
          sun_sign: 'Aries',
          moon_sign: 'Taurus',
          ascendant_sign: 'Gemini',
          life_path_number: 1,
          bio: ''
        });
      });
  }, []);

  const handleSave = async () => {
    const userId = localStorage.getItem('astralUserId') || 'guest_user';
    setSaveNotice(null);
    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, bio, photos })
      });
      if (!res.ok) throw new Error('Failed to save');
      setSaveNotice({
        type: 'ok',
        text: locale.startsWith('fa') ? 'تغییرات پروفایل ذخیره شد.' : 'Profile saved.'
      });
      setTimeout(() => setSaveNotice(null), 3000);
    } catch {
      setSaveNotice({
        type: 'err',
        text: locale.startsWith('fa') ? 'ذخیره پروفایل انجام نشد.' : 'Could not save profile.'
      });
    }
    setIsEditing(false);
  };

  if (!profile) return <div className="min-h-screen bg-astral-dark flex items-center justify-center"><Sparkles className="animate-spin text-mystic-purple" /></div>;

  return (
    <div className="min-h-screen flex flex-col p-6 space-y-6 pb-24 overflow-y-auto relative">
      <div className="flex justify-between items-center mb-2" style={{ direction: 'ltr' }}>
        <h1 className="font-display font-bold text-2xl" style={{ direction: locale === 'fa' || locale === 'ar' ? 'rtl' : 'ltr' }}>{t('profile.title', 'My Profile')}</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/settings')} className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
            <Settings className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>

      {saveNotice && (
        <div className={`px-3 py-2 rounded-xl text-xs text-center border ${
          saveNotice.type === 'ok'
            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-200'
            : 'bg-red-500/15 border-red-500/30 text-red-200'
        }`}>
          {saveNotice.text}
        </div>
      )}
      
      {/* 6 Grid Editor Gallery */}
      <ProfileGalleryEditor photos={photos} setPhotos={setPhotos} />

      {/* Astro Details */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass-panel p-4 flex flex-col items-center justify-center rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/10 blur-xl rounded-full" />
          <span className="text-xs uppercase text-gray-500 font-semibold tracking-wider mb-2">{t('profile.sun', 'Sun')}</span>
          <span className="font-display font-bold text-lg text-white">{getZodiac(profile.sun_sign)}</span>
        </div>
        <div className="glass-panel p-4 flex flex-col items-center justify-center rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-mystic-purple/10 blur-xl rounded-full" />
          <span className="text-xs uppercase text-gray-500 font-semibold tracking-wider mb-2">{t('profile.moon', 'Moon')}</span>
          <span className="font-display font-bold text-lg text-white">{getZodiac(profile.moon_sign)}</span>
        </div>
        <div className="glass-panel p-4 flex flex-col items-center justify-center rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-pink-500/10 blur-xl rounded-full" />
          <span className="text-xs uppercase text-gray-500 font-semibold tracking-wider mb-2">{t('profile.ascendant', 'Ascendant')}</span>
          <span className="font-display font-bold text-lg text-white">{getZodiac(profile.ascendant_sign)}</span>
        </div>
        <div className="glass-panel p-4 flex flex-col items-center justify-center rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-cosmic-gold/10 blur-xl rounded-full" />
          <span className="text-xs uppercase text-gray-500 font-semibold tracking-wider mb-2">{t('profile.lifepath', 'Life Path')}</span>
          <span className="font-display font-bold text-lg text-white"># {profile.life_path_number}</span>
        </div>
      </div>

      {/* Statistics Block */}
      <ProfileStatistics />

      {/* Bio Form Component */}
      <BioEditForm 
        bio={bio} 
        setBio={setBio} 
        isEditing={isEditing} 
        setIsEditing={setIsEditing} 
        onSave={handleSave} 
      />

      {/* Main Settings & Wallet Navigation Prominent Buttons */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        <button 
          onClick={() => navigate('/wallet')} 
          className="flex flex-col items-center justify-center p-4 rounded-2xl bg-gradient-to-br from-cosmic-gold/20 to-orange-500/10 border border-cosmic-gold/30 hover:border-cosmic-gold/50 transition-colors shadow-lg shadow-cosmic-gold/5"
        >
          <div className="w-10 h-10 rounded-full bg-cosmic-gold/20 text-cosmic-gold flex items-center justify-center mb-2">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-bold text-gray-200 text-sm">{t('settings.wallet', 'Vessel Wallet')}</span>
          <span className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">{t('wallet.get', 'Get Stardust')}</span>
        </button>

        <button 
          onClick={() => navigate('/settings')} 
          className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#1a1a24] border border-white/10 hover:border-white/20 transition-colors shadow-lg"
        >
          <div className="w-10 h-10 rounded-full bg-white/5 text-gray-400 flex items-center justify-center mb-2">
            <Settings className="w-5 h-5" />
          </div>
          <span className="font-bold text-gray-200 text-sm">{t('settings.title', 'Settings')}</span>
          <span className="text-[10px] text-gray-400 mt-1 uppercase tracking-wider">{t('settings.privacy', 'Privacy & More')}</span>
        </button>
      </div>

    </div>
  );
}
