import React from 'react';
import { motion } from 'motion/react';
import clsx from 'clsx';

export interface NatalChartRendererProps {
  size?: number;
  lines?: { p1: number; p2: number; color?: string }[];
  planets?: { angle: number; label: string; color?: string }[];
  className?: string;
}

export default function NatalChartRenderer({ size = 300, lines = [], planets = [], className }: NatalChartRendererProps) {
  const center = size / 2;
  const radius = center - 40;
  const innerRadius = radius - 60;

  // Render 12 houses
  const houses = Array.from({ length: 12 }).map((_, i) => {
    const angle = i * 30;
    const rad = (angle * Math.PI) / 180;
    const x1 = center + innerRadius * Math.cos(rad);
    const y1 = center + innerRadius * Math.sin(rad);
    const x2 = center + radius * Math.cos(rad);
    const y2 = center + radius * Math.sin(rad);
    
    // Label for house
    const labelAngle = angle + 15;
    const labelRad = (labelAngle * Math.PI) / 180;
    const lx = center + (radius - 18) * Math.cos(labelRad);
    const ly = center + (radius - 18) * Math.sin(labelRad);

    return (
      <g key={`house-${i}`}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.15)" strokeWidth={1.5} />
        <text x={lx} y={ly} fill="rgba(255,215,0,0.6)" fontSize="20" fontWeight="bold" textAnchor="middle" alignmentBaseline="middle">
          {['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'][i]}
        </text>
      </g>
    );
  });

  return (
    <div className={clsx("relative flex items-center justify-center pointer-events-none", className)} style={{ width: size, height: size }}>
      
      {/* Glow Effect behind the chart */}
      <div className="absolute inset-0 bg-mystic-purple/20 rounded-full blur-[100px]" />

      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="relative z-10 drop-shadow-[0_0_15px_rgba(255,215,0,0.2)]">
        {/* Outer Wheel */}
        <circle cx={center} cy={center} r={radius} fill="none" stroke="rgba(255,215,0,0.4)" strokeWidth="3" />
        <circle cx={center} cy={center} r={radius + 6} fill="none" stroke="rgba(255,215,0,0.15)" strokeWidth="1" />
        
        {/* Inner Wheel */}
        <circle cx={center} cy={center} r={innerRadius} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
        
        {/* Zodiac / House lines */}
        {houses}

        {/* Aspect Lines */}
        {lines.map((l, i) => {
          const r1 = (l.p1 * Math.PI) / 180;
          const r2 = (l.p2 * Math.PI) / 180;
          const x1 = center + innerRadius * Math.cos(r1);
          const y1 = center + innerRadius * Math.sin(r1);
          const x2 = center + innerRadius * Math.cos(r2);
          const y2 = center + innerRadius * Math.sin(r2);
          
          return (
             <motion.line 
                key={`line-${i}`}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.6 }}
                transition={{ duration: 1.5, delay: i * 0.1 }}
                x1={x1} y1={y1} x2={x2} y2={y2} 
                stroke={l.color || "rgba(157,78,221,0.5)"} 
                strokeWidth={1.5}
             />
          );
        })}

        {/* Planets */}
        {planets.map((p, i) => {
          const r = (p.angle * Math.PI) / 180;
          const px = center + (radius - 15) * Math.cos(r);
          const py = center + (radius - 15) * Math.sin(r);

          return (
            <motion.g 
              key={`planet-${i}`}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", delay: 0.5 + (i * 0.1) }}
            >
              <circle cx={px} cy={py} r="8" fill={p.color || "#9d4edd"} stroke="#1a1a24" strokeWidth="2" />
              <text x={px} y={py} fill="white" fontSize="8" fontWeight="bold" textAnchor="middle" alignmentBaseline="middle" dy="1">
                {p.label}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}
