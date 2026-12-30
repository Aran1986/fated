import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Stars } from 'lucide-react';
import EmailAuthForm from './EmailAuthForm';
import SocialLoginGroup from './SocialLoginGroup';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../hooks/useAuth';

import LanguageDropdown from '../ui/LanguageDropdown';

export default function AuthScreen() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { login } = useAuth();
  const [isRegister, setIsRegister] = useState(true);
  const [formData, setFormData] = useState({
    fullName: '', email: '', password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleToggleMode = () => {
    setIsRegister(!isRegister);
  };

  const handleSocialLogin = (provider: string) => {
    console.log('Logging in with:', provider);
    navigate('/onboarding');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!formData.email || !formData.password || (isRegister && !formData.fullName)) {
      setErrorMsg(t('auth.alertFillAll', "Please fill out all required fields."));
      return;
    }
    
    setIsLoading(true);
    try {
      if (isRegister) {
        navigate('/onboarding');
      } else {
        login("test_user_id");
        navigate('/chart');
      }
    } catch(err) {
      console.error(err);
      setErrorMsg(isRegister ? t('auth.alertFailRegister', "Registration failed.") : t('auth.alertFailLogin', "Login failed."));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen p-6 relative pb-[80px]">
      <div className="absolute top-4 right-4 z-50">
        <LanguageDropdown />
      </div>
      <div className="absolute top-0 inset-x-0 h-64 bg-mystic-purple/10 blur-[100px] pointer-events-none rounded-full" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-1 flex flex-col justify-center max-w-sm mx-auto w-full z-10"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-mystic-purple/20 mb-4 shadow-lg shadow-mystic-purple/20">
            <Stars className="text-mystic-purple w-8 h-8" />
          </div>
          <h1 className="font-display text-3xl font-bold mb-2">
            {isRegister ? t('auth.create', 'Discover Your Cosmos') : t('auth.welcome', 'Welcome Back')}
          </h1>
          <p className="text-gray-400">
            {isRegister ? t('auth.subtitle', 'Create an account to align the stars.') : t('auth.login_subtitle', 'Sign in to check your daily readings.')}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-200 text-xs text-center">
            {errorMsg}
          </div>
        )}

        <AnimatePresence mode="wait">
          <EmailAuthForm 
            key={isRegister ? 'register' : 'login'}
            isRegister={isRegister}
            formData={formData}
            onChange={handleChange}
            onSubmit={handleSubmit}
            onToggleMode={handleToggleMode}
            isLoading={isLoading}
          />
        </AnimatePresence>

        <div className="mt-8">
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-[#1a1a24] px-2 text-gray-500 uppercase tracking-wider font-semibold">{t('auth.orContinueWith', 'Or continue with')}</span>
            </div>
          </div>
          
          <SocialLoginGroup onLogin={handleSocialLogin} />
        </div>
      </motion.div>
    </div>
  );
}
