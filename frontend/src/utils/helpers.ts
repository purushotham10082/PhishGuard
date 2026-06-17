import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow } from 'date-fns';
import type { RiskLevel, Verdict } from '@/types/analysis';

// ─── Tailwind class merger ────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Risk level helpers ───────────────────────────────────
export function getRiskColor(level: RiskLevel): string {
  return {
    low:      '#22C55E',
    medium:   '#F59E0B',
    high:     '#F97316',
    critical: '#EF4444',
  }[level];
}

export function getRiskBgClass(level: RiskLevel): string {
  return {
    low:      'bg-status-success-dim text-status-success border-status-success/20',
    medium:   'bg-status-warning-dim text-status-warning border-status-warning/20',
    high:     'bg-orange-500/10 text-orange-400 border-orange-400/20',
    critical: 'bg-status-danger-dim text-status-danger border-status-danger/20',
  }[level];
}

export function getRiskLabel(level: RiskLevel): string {
  return {
    low:      'Low Risk',
    medium:   'Medium Risk',
    high:     'High Risk',
    critical: 'Critical Risk',
  }[level];
}

// ─── Verdict helpers ──────────────────────────────────────
export function getVerdictColor(verdict: Verdict): string {
  return verdict === 'phishing' ? '#EF4444' : '#22C55E';
}

export function getVerdictLabel(verdict: Verdict): string {
  return verdict === 'phishing' ? 'Phishing' : 'Legitimate';
}

// ─── Confidence helpers ───────────────────────────────────
export function formatConfidence(value: number): string {
  return `${Math.round(value * 100)}%`;
}

export function getRiskLevelFromScore(score: number): RiskLevel {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 35) return 'medium';
  return 'low';
}

// ─── Date helpers ─────────────────────────────────────────
export function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'MMM dd, yyyy HH:mm');
}

export function formatRelativeDate(dateStr: string): string {
  return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
}

// ─── File helpers ─────────────────────────────────────────
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getFileExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() ?? '';
}

// ─── Number helpers ───────────────────────────────────────
export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}

export function formatPercent(n: number, decimals = 1): string {
  return `${(n * 100).toFixed(decimals)}%`;
}

// ─── Email preview ────────────────────────────────────────
export function truncateEmail(content: string, maxLen = 200): string {
  const cleaned = content.replace(/\s+/g, ' ').trim();
  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen)}…` : cleaned;
}

// ─── Generate unique scan ID ──────────────────────────────
export function generateScanId(): string {
  return `scan_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
