import React from 'react';
import ZodiacChip from '../ui/ZodiacChip';

export interface MatchAstrologyStripProps {
  sunSign: string;
  moonSign: string;
  risingSign?: string;
}

export default function MatchAstrologyStrip({ sunSign, moonSign, risingSign }: MatchAstrologyStripProps) {
  return (
    <div className="flex gap-2 my-4 overflow-x-auto hide-scrollbar snap-x pb-1">
      <div className="snap-start flex-shrink-0">
        <ZodiacChip sign={sunSign} type="sun" />
      </div>
      <div className="snap-start flex-shrink-0">
        <ZodiacChip sign={moonSign} type="moon" />
      </div>
      {risingSign && (
        <div className="snap-start flex-shrink-0">
          <ZodiacChip sign={risingSign} type="rising" />
        </div>
      )}
    </div>
  );
}
