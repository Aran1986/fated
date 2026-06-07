import React, { useState } from 'react';
import { motion } from 'motion/react';
import Button from '../ui/Button';
import { useLanguage } from '../../contexts/LanguageContext';

export interface InitialBioStepProps {
  key?: React.Key;
  onComplete: (bio: string) => void;
  onSkip: () => void;
  isLoading?: boolean;
}

export default function InitialBioStep({ onComplete, onSkip, isLoading }: InitialBioStepProps) {
  const { t } = useLanguage();
  const [bio, setBio] = useState('');

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }} 
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-2xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-cosmic-gold to-white mb-2">{t('onboarding.bioTitle', 'Write Your Story')}</h2>
        <p className="text-sm text-gray-400">{t('onboarding.bioDesc', "Tell us a bit about your journey, interests, and what you're seeking in the cosmos.")}</p>
      </div>

      <div>
        <textarea 
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder={t('onboarding.bioPlaceholder', "e.g. I'm a passionate traveler who deeply aligns with Moon in Cancer vibes. Looking for meaningful connections and soul-expanding talks.")}
          className="w-full bg-white/5 border border-white/10 text-white rounded-2xl p-4 min-h-[120px] resize-y placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-mystic-purple/50 focus:border-transparent transition-all"
        />
        <div className="flex justify-end mt-2">
          <span className={`text-xs ${bio.length > 500 ? 'text-red-400' : 'text-gray-500'}`}>
            {bio.length}/500
          </span>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="button" onClick={onSkip} variant="glass" className="flex-1">
          {t('onboarding.skip', 'Skip')}
        </Button>
        <Button 
          type="button" 
          onClick={() => onComplete(bio)} 
          disabled={isLoading || bio.trim() === '' || bio.length > 500} 
          variant={bio.trim() !== '' ? "primary" : "outline"} 
          className="flex-[2] border-white/10"
        >
          {isLoading ? t('onboarding.saving', 'Saving...') : t('onboarding.continue', 'Continue')}
        </Button>
      </div>
    </motion.div>
  );
}
