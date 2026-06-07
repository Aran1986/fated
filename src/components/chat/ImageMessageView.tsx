import React from 'react';

export interface ImageMessageViewProps {
  imageUrl: string;
  alt?: string;
}

export default function ImageMessageView({ imageUrl, alt = 'Image' }: ImageMessageViewProps) {
  return (
    <div className="relative rounded-xl overflow-hidden mb-1 -mx-1 -mt-1 shadow-inner">
      <img 
        src={imageUrl} 
        alt={alt} 
        className="w-full h-48 object-cover hover:scale-105 transition-transform duration-500" 
      />
    </div>
  );
}
