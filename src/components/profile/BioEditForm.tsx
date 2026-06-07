import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

export interface BioEditFormProps {
  bio: string;
  setBio: React.Dispatch<React.SetStateAction<string>>;
  isEditing: boolean;
  setIsEditing: React.Dispatch<React.SetStateAction<boolean>>;
  onSave: () => void;
}

export default function BioEditForm({ bio, setBio, isEditing, setIsEditing, onSave }: BioEditFormProps) {
  const { t } = useLanguage();

  return (
    <div className="glass-panel p-5 rounded-2xl relative">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-gray-300 uppercase tracking-widest text-xs">{t('profile.bio', 'Cosmic Bio')}</h3>
        <button 
          onClick={() => isEditing ? onSave() : setIsEditing(true)} 
          className="text-mystic-purple text-sm font-semibold bg-white/5 px-4 py-1.5 rounded-full hover:bg-white/10 transition-colors"
        >
          {isEditing ? t('profile.save', 'Save') : t('profile.edit', 'Edit')}
        </button>
      </div>
      {isEditing ? (
        <textarea 
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder={t('profile.placeholder', 'Write something about your cosmic journey...')}
          className="w-full bg-black/20 border border-white/10 rounded-xl p-4 text-sm text-white focus:border-mystic-purple min-h-[120px] focus:outline-none transition-colors align-top resize-none"
        />
      ) : (
        <p className="text-sm text-gray-300 min-h-[60px] leading-relaxed italic border-l-2 border-mystic-purple pl-4">
          {bio || t('profile.empty', 'No bio written yet. Add some mystique.')}
        </p>
      )}
    </div>
  );
}
