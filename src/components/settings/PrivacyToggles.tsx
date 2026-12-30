import React, { useState } from 'react';
import { motion } from 'motion/react';
import { EyeOff, MapPinOff, Ghost } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

export default function PrivacyToggles() {
  const { t } = useLanguage();
  const readBool = (key: string) => {
    try {
      return localStorage.getItem(key) === 'true';
    } catch {
      return false;
    }
  };
  const [incognito, setIncognito] = useState(() => readBool('privacy_incognito'));
  const [hideDistance, setHideDistance] = useState(() => readBool('privacy_hideDistance'));
  const [hideActiveStatus, setHideActiveStatus] = useState(() => readBool('privacy_hideActiveStatus'));

  const updateToggle = (key: string, setter: (v: boolean) => void) => (val: boolean) => {
    setter(val);
    try {
      localStorage.setItem(key, String(val));
    } catch {}
  };

  const Toggle = ({ label, desc, icon: Icon, state, setter }: any) => (
    <div className="flex items-center justify-between p-4 bg-[#1a1a24] border border-white/5 rounded-2xl group cursor-pointer" onClick={() => setter(!state)}>
      <div className="flex gap-3 items-center">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${state ? 'bg-mystic-purple/20 text-mystic-purple' : 'bg-white/5 text-gray-400 group-hover:bg-white/10'}`}>
           <Icon className="w-5 h-5" />
        </div>
        <div className="flex flex-col">
           <span className="text-sm font-bold text-gray-200">{label}</span>
           <span className="text-xs text-gray-500 font-serif">{desc}</span>
        </div>
      </div>
      <button 
        className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${state ? 'bg-mystic-purple' : 'bg-gray-700'}`}
      >
         <motion.div animate={{ x: state ? 24 : 2 }} className="w-5 h-5 bg-white rounded-full absolute top-[2px]" />
      </button>
    </div>
  );

  return (
    <div className="space-y-4 mb-8">
       <h3 className="font-semibold text-gray-300 uppercase tracking-widest text-xs mb-2 pl-2">
         {t('settings.privacy', 'Cloaking & Privacy')}
       </h3>
       <div className="space-y-2">
          <Toggle 
            label={t('settings.incognito', 'Incognito Mode')} 
            desc={t('settings.incognitoDesc', 'Hide your profile from Match Feed')} 
            icon={Ghost} 
            state={incognito} 
            setter={updateToggle('privacy_incognito', setIncognito)} 
          />
          <Toggle 
            label={t('settings.hideDistance', 'Hide Distance')} 
            desc={t('settings.distanceDesc', 'Do not show how far away you are')} 
            icon={MapPinOff} 
            state={hideDistance} 
            setter={updateToggle('privacy_hideDistance', setHideDistance)} 
          />
          <Toggle 
            label={t('settings.hideActive', 'Hide Active Status')} 
            desc={t('settings.activeDesc', 'Do not show when you are online')} 
            icon={EyeOff} 
            state={hideActiveStatus} 
            setter={updateToggle('privacy_hideActiveStatus', setHideActiveStatus)} 
          />
       </div>
    </div>
  );
}
