import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Stars } from 'lucide-react';
import BirthDataStep from './onboarding/BirthDataStep';
import CosmicRevealStep from './onboarding/CosmicRevealStep';
import PhotoUploadStep from './onboarding/PhotoUploadStep';
import InitialBioStep from './onboarding/InitialBioStep';
import { useLanguage } from '../contexts/LanguageContext';
import LanguageDropdown from './ui/LanguageDropdown';

export default function Onboarding() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const refCode = searchParams.get('ref') || '';
  const prefillName = searchParams.get('name') || '';
  const prefillDate = searchParams.get('date') || '';
  const prefillTime = searchParams.get('time') || '';

  const [step, setStep] = useState<'photo' | 'bio' | 'birth' | 'reveal'>('photo');
  const [formData, setFormData] = useState({
    birthDate: prefillDate, birthTime: prefillTime, birthPlace: '', photoUrl: '', bio: '', fullName: prefillName || 'Test User'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [signs, setSigns] = useState({ sun: '', moon: '', rising: '' });

  useEffect(() => {
    // If the user already provided lots of info via a referral flow, maybe jump straight to birth data if there's no photo yet
    // Actually, letting them still choose photo/bio is good, but prefill is strictly set.
    if (prefillDate && prefillTime) {
       setStep('photo'); // Still start at photo
    }
  }, [prefillDate, prefillTime]);

  const handleChange = (data: Partial<typeof formData>) => {
    setFormData({ ...formData, ...data });
  };

  const handlePhotoComplete = (url: string) => {
    handleChange({ photoUrl: url });
    setStep('bio');
  };

  const handleBioComplete = (bio: string) => {
    handleChange({ bio });
    setStep('birth');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!formData.birthDate || !formData.birthTime || !formData.birthPlace) {
      setErrorMsg(t('onboarding.alertMissing', "Please select your complete date and time of birth, and enter your city."));
      return;
    }
    
    // Quick optimistic transition to eliminate slowness
    setIsLoading(true);
    
    // Fire network request in the background
    fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formData, email: 'test@universe.com', password: '123', refCode })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          localStorage.setItem('astralUserId', data.user?.id || "test_user_id");
          localStorage.setItem('astralDOB', formData.birthDate);
          localStorage.setItem('astralTime', formData.birthTime);
          if (data.signs) {
            localStorage.setItem('astralSunSign', data.signs.sun);
            localStorage.setItem('astralMoonSign', data.signs.moon);
            localStorage.setItem('astralRisingSign', data.signs.rising);
            setSigns(data.signs);
          }
          window.dispatchEvent(new Event('stardust-update'));
        } else {
          setErrorMsg(data.error || "Registration failed.");
        }
      })
      .catch(err => {
        console.error(err);
        localStorage.setItem('astralUserId', "test_user_id");
        localStorage.setItem('astralDOB', formData.birthDate);
        localStorage.setItem('astralTime', formData.birthTime);
      })
      .finally(() => {
        setIsLoading(false);
      });

    // Determine an immediate fallback sign based on month for instant visual
    const monthStr = formData.birthDate.split('-')[1];
    let fastSun = 'scorpio';
    if (monthStr === '03' || monthStr === '04') fastSun = 'aries';
    else if (monthStr === '05' || monthStr === '06') fastSun = 'gemini';
    else if (monthStr === '07' || monthStr === '08') fastSun = 'leo';
    
    setSigns({ sun: fastSun, moon: 'cancer', rising: 'libra' });
    setStep('reveal');
  };

  return (
    <div className="flex flex-col min-h-screen p-6 relative pb-[80px]">
      <div className="absolute top-4 right-4 z-50">
        <LanguageDropdown />
      </div>
      <div className="absolute top-0 inset-x-0 h-64 bg-mystic-purple/10 blur-[100px] pointer-events-none rounded-full" />
      
      <div className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full z-10">
        <AnimatePresence>
          {step === 'photo' && (
            <PhotoUploadStep 
              key="photo-step"
              onPhotoUploaded={handlePhotoComplete}
              onSkip={() => setStep('bio')}
            />
          )}

          {step === 'bio' && (
            <InitialBioStep 
              key="bio-step"
              onComplete={handleBioComplete}
              onSkip={() => setStep('birth')}
            />
          )}

          {step === 'birth' && (
            <motion.div 
              key="birth-step"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="text-center mb-10">
                <div className="inline-flex items-center justify-center p-3 rounded-full bg-mystic-purple/20 mb-4 shadow-lg shadow-mystic-purple/20">
                  <Stars className="text-mystic-purple w-8 h-8" />
                </div>
                <h1 className="font-display text-3xl font-bold mb-2">{t('onboarding.finalTitle', 'Final Alignment')}</h1>
                <p className="text-gray-400">{t('onboarding.finalDesc', 'Enter your precise birth details to calculate your chart.')}</p>
              </div>

              {errorMsg && (
                <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-200 text-xs text-center">
                  {errorMsg}
                </div>
              )}

              <BirthDataStep 
                formData={formData}
                isLoading={isLoading}
                onChange={handleChange}
                onSubmit={handleSubmit}
                onBack={() => navigate('/auth')}
              />
            </motion.div>
          )}

          {step === 'reveal' && (
            <CosmicRevealStep 
              key="reveal-step"
              signs={signs} 
              onContinue={() => navigate('/chart')} 
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
