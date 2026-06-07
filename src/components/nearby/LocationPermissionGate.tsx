import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, ShieldAlert } from 'lucide-react';
import Button from '../ui/Button';
import { useLanguage } from '../../contexts/LanguageContext';

export interface LocationPermissionGateProps {
  onGrantPermission: () => void;
  onDeny?: () => void;
  isLoading?: boolean;
}

export default function LocationPermissionGate({ onGrantPermission, onDeny, isLoading }: LocationPermissionGateProps) {
  const { t } = useLanguage();
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center p-8 max-w-sm mx-auto h-full text-center"
    >
      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500/20 to-mystic-purple/20 flex items-center justify-center mb-8 relative">
        <div className="absolute inset-0 rounded-full border-2 border-dashed border-mystic-purple/30 animate-[spin_10s_linear_infinite]" />
        <MapPin className="w-10 h-10 text-mystic-purple drop-shadow-lg" />
      </div>

      <h2 className="text-2xl font-display font-bold text-white mb-3">{t('nearby.enable', 'Enable Location')}</h2>
      <p className="text-gray-400 text-sm mb-8 leading-relaxed">
        {t('nearby.enableDesc', "To discover nearby cosmic connections and match with local energy signatures, we need access to your device's location.")}
      </p>

      <div className="w-full space-y-3">
        <Button 
          variant="primary" 
          fullWidth 
          onClick={onGrantPermission}
          disabled={isLoading}
          className="shadow-lg shadow-mystic-purple/20"
        >
          {isLoading ? t('nearby.requesting', 'Requesting...') : t('nearby.allow', 'Allow Location Access')}
        </Button>
        
        {onDeny && (
          <Button 
            variant="ghost" 
            fullWidth 
            onClick={onDeny}
          >
            {t('nearby.notNow', 'Not Now')}
          </Button>
        )}
      </div>

      <div className="mt-8 flex items-center gap-2 justify-center text-xs text-gray-500 bg-white/5 py-2 px-4 rounded-full">
        <ShieldAlert className="w-3.5 h-3.5" />
        <span>{t('nearby.privacy', 'Your exact location is never shared')}</span>
      </div>
    </motion.div>
  );
}
