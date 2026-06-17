import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import clsx from 'clsx';

export const FILTERS = [
  { id: 'none', label: 'Normal', value: 'none' },
  { id: 'sepia', label: 'Vintage', value: 'sepia(80%)' },
  { id: 'grayscale', label: 'B & W', value: 'grayscale(100%)' },
  { id: 'brightness', label: 'Bright', value: 'brightness(120%) contrast(110%)' },
  { id: 'contrast', label: 'Cinematic', value: 'contrast(120%) saturate(120%)' },
  { id: 'blur', label: 'Dreamy', value: 'blur(1px) contrast(110%)' },
];

export interface ImageFilterProps {
  currentFilter: string;
  onFilterSelect: (filter: string) => void;
  previewImage: string;
}

export default function ImageFilter({ currentFilter, onFilterSelect, previewImage }: ImageFilterProps) {
  const { t } = useLanguage();

  return (
    <div className="flex gap-4 overflow-x-auto py-2 no-scrollbar px-2 snap-x">
      {FILTERS.map((filter) => {
        const isActive = currentFilter === filter.value;
        return (
          <button
            key={filter.id}
            onClick={() => onFilterSelect(filter.value)}
            className={clsx(
              "flex flex-col items-center gap-2 flex-shrink-0 snap-center transition-all duration-200",
              isActive ? "scale-110 opacity-100" : "scale-100 opacity-60 hover:opacity-100"
            )}
          >
            <div 
              className={clsx(
                "w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors",
                isActive ? "border-mystic-purple" : "border-transparent"
              )}
            >
              <img 
                src={previewImage} 
                alt={filter.label} 
                className="w-full h-full object-cover" 
                style={{ filter: filter.value }} 
              />
            </div>
            <span className={clsx(
              "text-[10px] uppercase font-bold tracking-wider",
              isActive ? "text-mystic-purple" : "text-gray-400"
            )}>
              {filter.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
