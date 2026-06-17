import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { useLanguage } from '../../contexts/LanguageContext';

export interface ImageCropperProps {
  image: string;
  onCropComplete: (croppedArea: any, croppedAreaPixels: any) => void;
  filter: string;
}

export default function ImageCropper({ image, onCropComplete, filter }: ImageCropperProps) {
  const { t } = useLanguage();
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  const handleCropComplete = useCallback(
    (croppedArea: any, croppedAreaPixels: any) => {
      onCropComplete(croppedArea, croppedAreaPixels);
    },
    [onCropComplete]
  );

  return (
    <div className="relative w-full h-80 rounded-xl overflow-hidden bg-black/50 border border-white/10">
      <div style={{ filter }} className="absolute inset-0">
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="round"
          showGrid={false}
          onCropChange={setCrop}
          onCropComplete={handleCropComplete}
          onZoomChange={setZoom}
        />
      </div>
      <div className="absolute bottom-4 left-0 right-0 flex justify-center px-4">
        <input
          type="range"
          value={zoom}
          min={1}
          max={3}
          step={0.1}
          aria-labelledby="Zoom"
          onChange={(e) => setZoom(Number(e.target.value))}
          className="w-1/2 accent-mystic-purple"
        />
      </div>
    </div>
  );
}
