import React from 'react';
import { motion } from 'framer-motion';
import { getRiskColor, getRiskLabel } from '@/utils/helpers';
import type { RiskLevel } from '@/types/analysis';

interface RiskGaugeProps {
  score: number;
  level: RiskLevel;
  size?: 'sm' | 'md' | 'lg';
}

const sizes = {
  sm: { r: 36, stroke: 6, viewBox: '0 0 88 88', fontSize: 'text-lg', labelSize: 'text-[10px]' },
  md: { r: 52, stroke: 8, viewBox: '0 0 120 120', fontSize: 'text-2xl', labelSize: 'text-xs' },
  lg: { r: 70, stroke: 10, viewBox: '0 0 160 160', fontSize: 'text-4xl', labelSize: 'text-sm' },
};

export default function RiskGauge({ score, level, size = 'md' }: RiskGaugeProps) {
  const cfg = sizes[size];
  const cx = parseInt(cfg.viewBox.split(' ')[2]) / 2;
  const cy = parseInt(cfg.viewBox.split(' ')[3]) / 2;
  const circumference = 2 * Math.PI * cfg.r;
  // Semi-circle gauge (180°) — use 50% of circumference
  const arc = circumference * 0.75;
  const filled = arc * (score / 100);
  const color = getRiskColor(level);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <svg viewBox={cfg.viewBox} className={size === 'lg' ? 'w-40' : size === 'md' ? 'w-28' : 'w-20'}>
          {/* Track */}
          <circle
            cx={cx} cy={cy} r={cfg.r}
            fill="none"
            stroke="rgba(148,163,184,0.1)"
            strokeWidth={cfg.stroke}
            strokeDasharray={`${arc} ${circumference - arc}`}
            strokeDashoffset={circumference * 0.375}
            strokeLinecap="round"
          />
          {/* Progress */}
          <motion.circle
            cx={cx} cy={cy} r={cfg.r}
            fill="none"
            stroke={color}
            strokeWidth={cfg.stroke}
            strokeDasharray={`${arc} ${circumference - arc}`}
            strokeDashoffset={circumference * 0.375}
            strokeLinecap="round"
            initial={{ strokeDasharray: `0 ${circumference}` }}
            animate={{ strokeDasharray: `${filled} ${circumference - filled}` }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
            style={{ filter: `drop-shadow(0 0 6px ${color}80)` }}
          />
          {/* Score text */}
          <text x={cx} y={cy + 6} textAnchor="middle" className={`${cfg.fontSize} font-bold fill-current`}
            style={{ fill: color, fontFamily: 'Space Grotesk, sans-serif', fontSize: size === 'lg' ? 28 : size === 'md' ? 20 : 14, fontWeight: 700 }}>
            {score.toFixed(0)}
          </text>
          <text x={cx} y={cy + (size === 'lg' ? 22 : size === 'md' ? 16 : 12)} textAnchor="middle"
            style={{ fill: '#94A3B8', fontFamily: 'Inter, sans-serif', fontSize: size === 'lg' ? 10 : 8 }}>
            / 100
          </text>
        </svg>
      </div>
      <span className="text-xs font-semibold uppercase tracking-widest" style={{ color }}>
        {getRiskLabel(level)}
      </span>
    </div>
  );
}
