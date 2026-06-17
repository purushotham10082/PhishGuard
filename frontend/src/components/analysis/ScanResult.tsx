import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RiShieldCheckLine, RiAlertLine, RiLinkM, RiKey2Line,
  RiFileTextLine, RiInformationLine, RiArrowDownSLine,
} from 'react-icons/ri';
import RiskGauge from '@/components/ui/RiskGauge';
import { VerdictBadge, RiskBadge, ConfidenceBadge } from '@/components/ui/Badges';
import { cn, formatDate } from '@/utils/helpers';
import type { ScanResponse } from '@/types/analysis';

interface ScanResultProps {
  result: ScanResponse;
  onReset: () => void;
}

const severityColor: Record<string, string> = {
  high:   'text-status-danger border-status-danger/20 bg-status-danger-dim',
  medium: 'text-status-warning border-status-warning/20 bg-status-warning-dim',
  low:    'text-status-success border-status-success/20 bg-status-success-dim',
};

function IndicatorCard({ indicator }: { indicator: any }) {
  return (
    <div className={cn('p-3 rounded-xl border text-sm', severityColor[indicator.severity])}>
      <div className="flex items-start justify-between gap-2 mb-1">
        <span className="font-semibold">{indicator.feature}</span>
        <span className="font-mono text-xs opacity-80 whitespace-nowrap">{String(indicator.value)}</span>
      </div>
      <p className="text-xs opacity-75 leading-relaxed">{indicator.description}</p>
    </div>
  );
}

function Section({ title, icon, children, defaultOpen = true }: any) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="glass-card overflow-hidden">
      <button onClick={() => setOpen(p => !p)}
        className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
        <div className="flex items-center gap-2 text-sm font-semibold text-text-primary">
          {icon}{title}
        </div>
        <RiArrowDownSLine className={cn('text-text-muted transition-transform', open ? 'rotate-180' : '')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height:0, opacity:0 }} animate={{ height:'auto', opacity:1 }}
            exit={{ height:0, opacity:0 }} transition={{ duration:0.2 }}>
            <div className="px-4 pb-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ScanResult({ result, onReset }: ScanResultProps) {
  const isPhishing = result.verdict === 'phishing';

  return (
    <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} className="space-y-4">
      {/* Hero verdict card */}
      <motion.div initial={{ scale:0.97, opacity:0 }} animate={{ scale:1, opacity:1 }} transition={{ duration:0.4 }}
        className={cn('glass-card p-6 border-2',
          isPhishing ? 'border-status-danger/40' : 'border-status-success/40')}>
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Gauge */}
          <div className="flex-shrink-0">
            <RiskGauge score={result.risk_score} level={result.risk_level as any} size="lg" />
          </div>

          {/* Details */}
          <div className="flex-1 text-center sm:text-left space-y-3">
            <div className="flex items-center justify-center sm:justify-start gap-3">
              {isPhishing
                ? <RiAlertLine className="text-3xl text-status-danger" />
                : <RiShieldCheckLine className="text-3xl text-status-success" />}
              <VerdictBadge verdict={result.verdict as any} size="lg" />
            </div>

            <p className="text-sm text-text-secondary leading-relaxed max-w-xl">
              {result.explanation}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-text-muted">
              <span>Confidence: <ConfidenceBadge value={result.confidence} /></span>
              <span className="font-mono">{result.processing_time_ms}ms</span>
              <span>{formatDate(result.scanned_at)}</span>
            </div>
          </div>

          <button onClick={onReset} className="btn-secondary self-start">
            New Scan
          </button>
        </div>
      </motion.div>

      {/* Phishing indicators */}
      {result.indicators.length > 0 && (
        <Section title={`Phishing Indicators (${result.indicators.length})`} icon={<RiAlertLine className="text-status-danger" />}>
          <div className="grid sm:grid-cols-2 gap-3">
            {result.indicators.map((ind, i) => <IndicatorCard key={i} indicator={ind} />)}
          </div>
        </Section>
      )}

      {/* URL analysis */}
      <Section title="URL Analysis" icon={<RiLinkM className="text-brand-primary" />} defaultOpen={result.features.url_count > 0}>
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { label: 'Total URLs', value: result.features.url_count },
              { label: 'Suspicious', value: result.features.suspicious_url_count, danger: result.features.suspicious_url_count > 0 },
              { label: 'Has HTML', value: result.features.has_html ? 'Yes' : 'No' },
            ].map(({ label, value, danger }) => (
              <div key={label} className="p-3 rounded-xl bg-bg-primary border border-border">
                <p className="text-xs text-text-muted mb-1">{label}</p>
                <p className={cn('font-semibold font-mono', danger ? 'text-status-danger' : 'text-text-primary')}>{value}</p>
              </div>
            ))}
          </div>
          {result.features.urls.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs text-text-muted font-semibold uppercase tracking-wider">Extracted URLs</p>
              {result.features.urls.slice(0, 8).map((url, i) => (
                <p key={i} className="text-xs font-mono text-brand-primary bg-bg-primary rounded-lg px-3 py-1.5 border border-border truncate">{url}</p>
              ))}
              {result.features.urls.length > 8 && (
                <p className="text-xs text-text-muted pl-1">+{result.features.urls.length - 8} more</p>
              )}
            </div>
          )}
        </div>
      </Section>

      {/* Keywords */}
      <Section title="Keyword Analysis" icon={<RiKey2Line className="text-status-warning" />} defaultOpen={result.features.keyword_count > 0}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-3 rounded-xl bg-bg-primary border border-border">
              <p className="text-xs text-text-muted mb-1">Suspicious Keywords</p>
              <p className={cn('font-semibold font-mono', result.features.keyword_count > 0 ? 'text-status-warning' : 'text-status-success')}>
                {result.features.keyword_count}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-bg-primary border border-border">
              <p className="text-xs text-text-muted mb-1">Capital Ratio</p>
              <p className={cn('font-semibold font-mono', result.features.capital_ratio > 0.3 ? 'text-status-warning' : 'text-text-primary')}>
                {(result.features.capital_ratio * 100).toFixed(1)}%
              </p>
            </div>
          </div>
          {result.features.suspicious_keywords.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {result.features.suspicious_keywords.map((kw, i) => (
                <span key={i} className="badge-warning">{kw}</span>
              ))}
            </div>
          )}
        </div>
      </Section>

      {/* Text statistics */}
      <Section title="Email Statistics" icon={<RiFileTextLine className="text-text-muted" />} defaultOpen={false}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          {[
            { label: 'Length', value: result.features.email_length.toLocaleString() + ' chars' },
            { label: 'Special Chars', value: result.features.special_char_count },
            { label: 'Has Attachment', value: result.features.has_attachments ? 'Yes' : 'No' },
            { label: 'Sender Domain', value: result.features.sender_domain ?? 'N/A' },
          ].map(({ label, value }) => (
            <div key={label} className="p-3 rounded-xl bg-bg-primary border border-border">
              <p className="text-xs text-text-muted mb-1">{label}</p>
              <p className="text-sm font-semibold font-mono text-text-primary truncate">{value}</p>
            </div>
          ))}
        </div>
      </Section>
    </motion.div>
  );
}
