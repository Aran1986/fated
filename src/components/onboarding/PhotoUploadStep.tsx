import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Upload, X, Crop, Image as ImageIcon } from 'lucide-react';
import Button from '../ui/Button';
import { useLanguage } from '../../contexts/LanguageContext';
import PhotoEditorModal from '../photo-editor/PhotoEditorModal';

export interface PhotoUploadStepProps {
  key?: React.Key;
  onPhotoUploaded: (url: string) => void;
  onSkip: () => void;
  isLoading?: boolean;
}

export default function PhotoUploadStep({ onPhotoUploaded, onSkip, isLoading }: PhotoUploadStepProps) {
  const { t } = useLanguage();
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setOriginalImage(url);
      setEditorOpen(true);
    }
  };

  const handleEditorSave = (editedImageSrc: string) => {
    setPhotoPreview(editedImageSrc);
    setEditorOpen(false);
  };

  const handleContinue = () => {
    if (photoPreview) {
      onPhotoUploaded(photoPreview); // In a real app, upload this to a server
    } else {
      onSkip();
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }} 
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="text-2xl font-display font-bold text-white mb-2">{t('onboarding.photoTitle', 'Show Your Vibe')}</h2>
        <p className="text-sm text-gray-400">{t('onboarding.photoDesc', 'Upload a nice photo to help the cosmic algorithm find your perfect match.')}</p>
      </div>

      <div className="flex flex-col items-center justify-center">
        <input 
          type="file" 
          accept="image/*" 
          className="hidden" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
        />
        
        {photoPreview ? (
          <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-full border-4 border-mystic-purple/30 overflow-hidden shadow-[0_0_50px_rgba(157,78,221,0.2)]">
            <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-black/50 p-2 flex justify-center gap-4">
              <button onClick={() => setEditorOpen(true)} className="p-2 text-white hover:text-mystic-purple transition-colors">
                <Crop className="w-5 h-5" />
              </button>
              <button onClick={() => setPhotoPreview(null)} className="p-2 text-white hover:text-red-400 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        ) : (
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-48 h-48 sm:w-56 sm:h-56 rounded-full border-2 border-dashed border-white/20 bg-white/5 flex flex-col items-center justify-center gap-3 hover:border-mystic-purple/50 hover:bg-mystic-purple/5 transition-all group"
          >
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-mystic-purple/20 transition-colors">
              <Upload className="w-8 h-8 text-gray-400 group-hover:text-mystic-purple transition-colors" />
            </div>
            <span className="text-sm font-medium text-gray-400 group-hover:text-white transition-colors">{t('onboarding.tapToUpload', 'Tap to Upload')}</span>
          </button>
        )}
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="button" onClick={onSkip} variant="glass" className="flex-1">
          {t('onboarding.skip', 'Skip')}
        </Button>
        <Button 
          type="button" 
          onClick={handleContinue} 
          disabled={isLoading || !photoPreview} 
          variant={photoPreview ? "primary" : "outline"} 
          className="flex-[2] border-white/10"
        >
          {isLoading ? t('onboarding.processing', 'Processing...') : (photoPreview ? t('onboarding.usePhoto', 'Use This Photo') : t('onboarding.selectPhoto', 'Select Photo'))}
        </Button>
      </div>

      <PhotoEditorModal 
        isOpen={editorOpen}
        imageSrc={originalImage}
        onClose={() => setEditorOpen(false)}
        onSave={handleEditorSave}
      />
    </motion.div>
  );
}
