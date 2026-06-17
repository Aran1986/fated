import React from 'react';
import { motion } from 'motion/react';
import TextInput from '../ui/TextInput';
import Button from '../ui/Button';
import { useLanguage } from '../../contexts/LanguageContext';

export interface BirthDataStepProps {
  formData: {
    birthDate: string;
    birthTime: string;
    birthPlace: string;
  };
  isLoading: boolean;
  onChange: (data: any) => void;
  onBack: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function BirthDataStep({ 
  formData, 
  isLoading, 
  onChange, 
  onBack, 
  onSubmit 
}: BirthDataStepProps) {
  const { t } = useLanguage();
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <motion.div 
        key="birth-data-step"
        initial={{ opacity: 0, x: 20 }} 
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20, transition: { duration: 0.1 } }}
        transition={{ duration: 0.3 }}
        className="space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{t('onboarding.dob', 'Date of Birth')}</label>
          <div className="flex gap-2">
            <select 
              value={formData.birthDate.split('-')[2] || ""}
              onChange={(e) => onChange({ birthDate: `${formData.birthDate.split('-')[0] || '2000'}-${formData.birthDate.split('-')[1] || '01'}-${e.target.value.padStart(2, '0')}` })}
              className="w-1/3 bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple transition-colors appearance-none"
              required
            >
              <option value="" disabled>{t('onboarding.day', 'Day')}</option>
              {Array.from({ length: 31 }).map((_, i) => (
                <option key={i+1} value={(i+1).toString()}>{i+1}</option>
              ))}
            </select>
            <select 
              value={formData.birthDate.split('-')[1] || ""}
              onChange={(e) => onChange({ birthDate: `${formData.birthDate.split('-')[0] || '2000'}-${e.target.value.padStart(2, '0')}-${formData.birthDate.split('-')[2] || '01'}` })}
              className="w-1/3 bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple transition-colors appearance-none"
              required
            >
              <option value="" disabled>{t('onboarding.month', 'Month')}</option>
              {Array.from({ length: 12 }).map((_, i) => (
                <option key={i+1} value={(i+1).toString()}>{i+1}</option>
              ))}
            </select>
            <select 
              value={formData.birthDate.split('-')[0] || ""}
              onChange={(e) => onChange({ birthDate: `${e.target.value}-${formData.birthDate.split('-')[1] || '01'}-${formData.birthDate.split('-')[2] || '01'}` })}
              className="w-1/3 bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple transition-colors appearance-none"
              required
            >
              <option value="" disabled>{t('onboarding.year', 'Year')}</option>
              {Array.from({ length: 100 }).map((_, i) => {
                const year = new Date().getFullYear() - 18 - i;
                return <option key={year} value={year.toString()}>{year}</option>;
              })}
            </select>
          </div>
        </div>
        
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{t('onboarding.exactTime', 'Exact Time (24 Hour)')}</label>
          <div className="flex gap-2">
            <select 
              value={formData.birthTime.split(':')[0] || ""}
              onChange={(e) => onChange({ birthTime: `${e.target.value}:${formData.birthTime.split(':')[1] || '00'}` })}
              className="w-1/2 bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple transition-colors appearance-none"
              required
            >
              <option value="" disabled>{t('onboarding.hour', 'Hour')}</option>
              {Array.from({ length: 24 }).map((_, i) => (
                <option key={i} value={i.toString().padStart(2, '0')}>{i.toString().padStart(2, '0')}</option>
              ))}
            </select>
            <select 
              value={formData.birthTime.split(':')[1] || ""}
              onChange={(e) => onChange({ birthTime: `${formData.birthTime.split(':')[0] || '12'}:${e.target.value}` })}
              className="w-1/2 bg-[#1a1a24] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-mystic-purple transition-colors appearance-none"
              required
            >
              <option value="" disabled>{t('onboarding.minute', 'Minute')}</option>
              {Array.from({ length: 60 }).map((_, i) => (
                <option key={i} value={i.toString().padStart(2, '0')}>{i.toString().padStart(2, '0')}</option>
              ))}
            </select>
          </div>
          <p className="text-xs text-mystic-purple mt-2 opacity-80">{t('onboarding.crucialAscendant', 'Crucial for Ascendant accuracy.')}</p>
        </div>
        
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{t('onboarding.city', 'City of Birth')}</label>
          <TextInput 
            required 
            type="text" 
            name="birthPlace" 
            value={formData.birthPlace} 
            onChange={(e) => onChange({ birthPlace: e.target.value })} 
            placeholder={t('onboarding.cityPlaceholder', "e.g. Los Angeles, CA")} 
          />
        </div>
        
        <div className="flex gap-3 mt-6">
          <Button type="button" onClick={onBack} variant="glass" className="flex-1">
            {t('onboarding.back', 'Back')}
          </Button>
          <Button type="submit" disabled={isLoading} variant="primary" className="flex-[2]">
            {isLoading ? t('onboarding.calculating', 'Calculating...') : t('onboarding.calculateChart', 'Calculate Chart')}
          </Button>
        </div>
      </motion.div>
    </form>
  );
}
