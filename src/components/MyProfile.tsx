import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, Camera, Sparkles, X, Plus } from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import { useLanguage } from '../contexts/LanguageContext';

export default function MyProfile() {
  const { t } = useLanguage();
  
  const getZodiac = (sign: string) => sign ? t(`zodiac.${sign.toLowerCase()}`, sign) : '';

  const [profile, setProfile] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const userId = localStorage.getItem('astralUserId');
    if (userId) {
      fetch(`/api/me?userId=${userId}`).then(res => res.json()).then(data => {
        setProfile(data.user);
        setBio(data.user.bio || '');
        setPhotos(data.user.photos || (data.user.profile_picture_url ? [data.user.profile_picture_url] : []));
      });
    }
  }, []);

  const handleSave = async () => {
    const userId = localStorage.getItem('astralUserId');
    await fetch('/api/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, bio, photos })
    });
    setIsEditing(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      // Create local blob URLs for immediate display instead of uploading to mock server
      // In production, we would upload to S3/R2 here
      const newUrls = Array.from(e.target.files).map((file: File) => URL.createObjectURL(file));
      setPhotos(prev => [...prev, ...newUrls]);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  if (!profile) return <div className="min-h-screen bg-astral-dark flex items-center justify-center"><Sparkles className="animate-spin text-mystic-purple" /></div>;

  return (
    <div className="min-h-screen flex flex-col p-6 space-y-6 pb-24 overflow-y-auto">
      <h1 className="font-display font-bold text-2xl mb-2">{t('profile.title', 'My Profile')}</h1>
      
      {/* Photos Section */}
      <div className="space-y-3">
        <h3 className="font-semibold text-gray-400 uppercase tracking-widest text-xs flex justify-between items-center">
          {t('profile.photos', 'Cosmic Manifestations')}
          <span className="text-[10px] text-gray-500 font-normal">{photos.length} / 6 {t('profile.allowed', 'Allowed')}</span>
        </h3>
        
        <div className="grid grid-cols-3 gap-3">
          <AnimatePresence>
            {photos.map((photo, i) => (
              <motion.div 
                key={photo}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="aspect-[3/4] relative rounded-xl overflow-hidden glass-panel group"
              >
                <img src={photo} className="w-full h-full object-cover" alt={`Gallery ${i}`} />
                <button 
                  onClick={() => removePhoto(i)}
                  className="absolute top-1.5 right-1.5 bg-black/60 p-1.5 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {photos.length < 6 && (
            <motion.div layout className="aspect-[3/4] rounded-xl border-2 border-dashed border-white/20 hover:border-mystic-purple/50 bg-white/5 flex items-center justify-center cursor-pointer transition-colors" onClick={() => fileInputRef.current?.click()}>
              <div className="flex flex-col items-center text-gray-400">
                <Plus className="w-6 h-6 mb-1 text-mystic-purple" />
                <span className="text-[10px] font-medium uppercase tracking-wider">{t('profile.add', 'Add Aura')}</span>
              </div>
            </motion.div>
          )}
        </div>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*" 
          multiple 
          className="hidden" 
        />
      </div>

      <div className="glass-panel p-5 rounded-2xl relative">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-gray-300 uppercase tracking-widest text-xs">{t('profile.bio', 'Cosmic Bio')}</h3>
          <button onClick={() => isEditing ? handleSave() : setIsEditing(true)} className="text-mystic-purple text-sm font-semibold bg-white/5 px-4 py-1.5 rounded-full">
            {isEditing ? t('profile.save', 'Save') : t('profile.edit', 'Edit')}
          </button>
        </div>
        {isEditing ? (
          <textarea 
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder={t('profile.placeholder', 'Write something about your cosmic journey...')}
            className="w-full bg-black/20 border border-white/10 rounded-xl p-4 text-sm text-white focus:border-mystic-purple min-h-[120px] focus:outline-none transition-colors align-top"
          />
        ) : (
          <p className="text-sm text-gray-300 min-h-[60px] leading-relaxed italic border-l-2 border-mystic-purple pl-4">{profile.bio || t('profile.empty', 'No bio written yet. Add some mystique.')}</p>
        )}
      </div>

       <div className="grid grid-cols-2 gap-3 pb-8">
        <div className="glass-panel p-4 flex flex-col items-center justify-center rounded-2xl">
          <span className="text-sm uppercase text-gray-500 font-semibold tracking-wider mb-2">{t('profile.sun', 'Sun')}</span>
          <span className="font-display font-bold text-lg text-white">{getZodiac(profile.sun_sign)}</span>
        </div>
        <div className="glass-panel p-4 flex flex-col items-center justify-center rounded-2xl">
          <span className="text-sm uppercase text-gray-500 font-semibold tracking-wider mb-2">{t('profile.moon', 'Moon')}</span>
          <span className="font-display font-bold text-lg text-white">{getZodiac(profile.moon_sign)}</span>
        </div>
        <div className="glass-panel p-4 flex flex-col items-center justify-center rounded-2xl">
          <span className="text-sm uppercase text-gray-500 font-semibold tracking-wider mb-2">{t('profile.ascendant', 'Ascendant')}</span>
          <span className="font-display font-bold text-lg text-white">{getZodiac(profile.ascendant_sign)}</span>
        </div>
        <div className="glass-panel p-4 flex flex-col items-center justify-center rounded-2xl">
          <span className="text-sm uppercase text-gray-500 font-semibold tracking-wider mb-2">{t('profile.lifepath', 'Life Path')}</span>
          <span className="font-display font-bold text-lg text-white"># {profile.life_path_number}</span>
        </div>
      </div>
    </div>
  );
}
