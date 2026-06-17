import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Edit2 } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import PhotoEditorModal from '../photo-editor/PhotoEditorModal';

export interface ProfileGalleryEditorProps {
  photos: string[];
  setPhotos: React.Dispatch<React.SetStateAction<string[]>>;
}

export default function ProfileGalleryEditor({ photos, setPhotos }: ProfileGalleryEditorProps) {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [currentImageSrc, setCurrentImageSrc] = useState<string | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const url = URL.createObjectURL(e.target.files[0]);
      setCurrentImageSrc(url);
      setEditingIndex(null); // Newly added, will append
      setEditorOpen(true);
      // Reset input so the same file could be selected again if needed
      e.target.value = '';
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const openEditorForExisting = (index: number) => {
    setCurrentImageSrc(photos[index]);
    setEditingIndex(index);
    setEditorOpen(true);
  };

  const handleEditorSave = (editedImageSrc: string) => {
    if (editingIndex !== null) {
      // Update existing photo
      const newPhotos = [...photos];
      newPhotos[editingIndex] = editedImageSrc;
      setPhotos(newPhotos);
    } else {
      // Append new photo
      setPhotos(prev => [...prev, editedImageSrc].slice(0, 6));
    }
    setEditorOpen(false);
  };

  return (
    <div className="space-y-3 relative z-10">
      <h3 className="font-semibold text-gray-400 uppercase tracking-widest text-xs flex justify-between items-center">
        {t('profile.photos', 'Cosmic Manifestations')}
        <span className="text-[10px] text-gray-500 font-normal">{photos.length} / 6 {t('profile.allowed', 'Allowed')}</span>
      </h3>
      
      <div className="grid grid-cols-3 gap-3">
        <AnimatePresence>
          {photos.map((photo, i) => (
            <motion.div 
              key={photo + i}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="aspect-[3/4] relative rounded-xl overflow-hidden glass-panel group"
            >
              <img src={photo} className="w-full h-full object-cover" alt={`Gallery ${i}`} />
              <div className="absolute top-1.5 right-1.5 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => removePhoto(i)}
                  className="bg-black/60 p-1.5 rounded-full text-white backdrop-blur-sm hover:bg-red-500/80 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => openEditorForExisting(i)}
                  className="bg-black/60 p-1.5 rounded-full text-white backdrop-blur-sm hover:bg-mystic-purple/80 transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {photos.length < 6 && (
          <motion.div layout className="aspect-[3/4] rounded-xl border-2 border-dashed border-white/20 hover:border-mystic-purple/50 bg-white/5 flex items-center justify-center cursor-pointer transition-colors" onClick={() => fileInputRef.current?.click()}>
            <div className="flex flex-col items-center text-gray-400">
              <Plus className="w-6 h-6 mb-1 text-mystic-purple" />
              <span className="text-[10px] font-medium uppercase tracking-wider text-center px-1">{t('profile.add', 'Add Aura')}</span>
            </div>
          </motion.div>
        )}
      </div>
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />

      <PhotoEditorModal 
        isOpen={editorOpen}
        imageSrc={currentImageSrc}
        onClose={() => setEditorOpen(false)}
        onSave={handleEditorSave}
      />
    </div>
  );
}
