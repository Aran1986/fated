import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check } from 'lucide-react';
import ImageCropper from './ImageCropper';
import ImageFilter from './ImageFilter';
import { getCroppedImg } from './cropUtils';
import { useLanguage } from '../../contexts/LanguageContext';
import Button from '../ui/Button';

export interface PhotoEditorModalProps {
  isOpen: boolean;
  imageSrc: string | null;
  onClose: () => void;
  onSave: (editedImageSrc: string) => void;
}

export default function PhotoEditorModal({ isOpen, imageSrc, onClose, onSave }: PhotoEditorModalProps) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState('none');
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Do not return null early so AnimatePresence can handle the exit animation
  
  const handleSave = async () => {
    if (!croppedAreaPixels || !imageSrc) return;
    try {
      setIsProcessing(true);
      const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels, { horizontal: false, vertical: false }, filter);
      onSave(croppedImage);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const modalContent = (
    <AnimatePresence>
      {isOpen && imageSrc && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex flex-col bg-black/95 backdrop-blur-xl"
        >
          <div className="w-full max-w-md mx-auto flex flex-col h-full relative">
            <div className="flex items-center justify-between p-4 border-b border-white/10 pt-safe mt-safe mt-4 sm:mt-0">
              <button onClick={onClose} className="p-2 text-gray-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
              <h3 className="font-display font-medium text-white">{t('editor.editPhoto', 'Edit Photo')}</h3>
              <button 
                onClick={handleSave} 
                disabled={isProcessing}
                className="p-2 text-mystic-purple hover:text-white transition-colors disabled:opacity-50"
              >
                <Check className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 flex flex-col p-4 gap-6 w-full justify-center">
              <ImageCropper 
                image={imageSrc} 
                filter={filter} 
                onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)} 
              />
              
              <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3 ml-2">{t('editor.filters', 'Filters')}</h4>
                <ImageFilter 
                  currentFilter={filter} 
                  onFilterSelect={setFilter} 
                  previewImage={imageSrc} 
                />
              </div>
              
              <Button 
                onClick={handleSave} 
                disabled={isProcessing} 
                variant="primary" 
                className="w-full mt-4"
              >
                {isProcessing ? t('editor.processing', 'Processing...') : t('editor.apply', 'Apply Changes')}
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}
