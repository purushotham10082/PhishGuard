import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/helpers';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: { value: number; label: string };
  variant?: 'default' | 'danger' | 'success' | 'warning' | 'info';
  delay?: number;
}

const variantStyles = {
  default: { border: 'border-border',              icon: 'bg-brand-glow text-brand-primary',       glow: '' },
  danger:  { border: 'border-status-danger/20',    icon: 'bg-status-danger-dim text-status-danger', glow: 'hover:shadow-glow-danger' },
  success: { border: 'border-status-success/20',   icon: 'bg-status-success-dim text-status-success', glow: 'hover:shadow-glow-success' },
  warning: { border: 'border-status-warning/20',   icon: 'bg-status-warning-dim text-status-warning', glow: '' },
  info:    { border: 'border-status-info/20',      icon: 'bg-status-info-dim text-status-info',    glow: '' },
};

export default function StatCard({ title, value, subtitle, icon, trend, variant = 'default', delay = 0 }: StatCardProps) {
  const s = variantStyles[variant];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className={cn('glass-card p-5 border transition-all duration-300 hover:border-brand-primary/30', s.border, s.glow)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-text-muted uppercase tracking-widest mb-2">{title}</p>
          <p className="text-3xl font-display font-bold text-text-primary leading-none mb-1">
            {value}
          </p>
          {subtitle && <p className="text-xs text-text-muted mt-1.5">{subtitle}</p>}
          {trend && (
            <div className={cn('inline-flex items-center gap-1 mt-2 text-xs font-semibold',
              trend.value >= 0 ? 'text-status-success' : 'text-status-danger')}>
              <span>{trend.value >= 0 ? '↑' : '↓'}</span>
              <span>{Math.abs(trend.value)}% {trend.label}</span>
            </div>
          )}
        </div>
        <div className={cn('flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-xl', s.icon)}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
