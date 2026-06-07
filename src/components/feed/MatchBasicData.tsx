import React from 'react';
import { MapPin } from 'lucide-react';

export interface MatchBasicDataProps {
  name: string;
  age?: number;
  location?: string;
  onNameClick?: () => void;
}

export default function MatchBasicData({ name, age, location, onNameClick }: MatchBasicDataProps) {
  return (
    <div>
      <h3 
        className="font-display font-bold text-3xl pointer-events-auto cursor-pointer leading-tight shadow-black drop-shadow-md" 
        onClick={(e) => {
          e.stopPropagation();
          onNameClick?.();
        }}
      >
        {name}{age ? `, ${age}` : ''}
      </h3>
      {location && (
        <div className="flex items-center gap-1.5 text-gray-300 mt-1 text-sm font-medium drop-shadow-md">
          <MapPin className="w-3.5 h-3.5" />
          {location}
        </div>
      )}
    </div>
  );
}
