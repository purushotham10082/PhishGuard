import React from 'react';
import { RiShieldCheckLine, RiAlertLine } from 'react-icons/ri';
import { cn } from '@/utils/helpers';
import type { Verdict, RiskLevel } from '@/types/analysis';

export function VerdictBadge({ verdict, size = 'md' }: { verdict: Verdict; size?: 'sm' | 'md' | 'lg' }) {
  const isPhishing = verdict === 'phishing';
  const sizeClasses = { sm: 'text-xs px-2 py-0.5', md: 'text-sm px-3 py-1', lg: 'text-base px-4 py-1.5' };
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full font-semibold border',
      sizeClasses[size],
      isPhishing
        ? 'bg-status-danger-dim text-status-danger border-status-danger/30'
        : 'bg-status-success-dim text-status-success border-status-success/30'
    )}>
      {isPhishing ? <RiAlertLine className="text-xs" /> : <RiShieldCheckLine className="text-xs" />}
      {isPhishing ? 'Phishing' : 'Legitimate'}
    </span>
  );
}

export function RiskBadge({ level }: { level: RiskLevel }) {
  const styles: Record<RiskLevel, string> = {
    low:      'bg-status-success-dim text-status-success border-status-success/30',
    medium:   'bg-status-warning-dim text-status-warning border-status-warning/30',
    high:     'bg-orange-500/10 text-orange-400 border-orange-400/30',
    critical: 'bg-status-danger-dim text-status-danger border-status-danger/30',
  };
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border', styles[level])}>
      {level.toUpperCase()}
    </span>
  );
}

export function ConfidenceBadge({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color = pct >= 85 ? 'text-status-success' : pct >= 65 ? 'text-status-warning' : 'text-text-secondary';
  return (
    <span className={cn('font-mono font-bold tabular-nums', color)}>{pct}%</span>
  );
}
