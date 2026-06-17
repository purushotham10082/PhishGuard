import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import EmailInput from '@/components/analysis/EmailInput';
import ScanResult from '@/components/analysis/ScanResult';
import { analysisApi } from '@/utils/api';
import { useAnalysisStore } from '@/store/analysisStore';
import type { ScanResponse } from '@/types/analysis';

export default function AnalyzePage() {
  const [result, setResult] = useState<ScanResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const { addToHistory } = useAnalysisStore();

  const handleSubmit = async (content: string, source: 'paste'|'txt'|'eml', filename?: string) => {
    setLoading(true);
    try {
      const res = await analysisApi.analyzeText({ content, source, filename });
      setResult(res);
      addToHistory({
        id: res.id,
        verdict: res.verdict as any,
        confidence: res.confidence,
        risk_score: res.risk_score,
        risk_level: res.risk_level as any,
        email_preview: res.email_preview,
        subject: res.features.subject,
        scanned_at: res.scanned_at,
        processing_time_ms: res.processing_time_ms,
      });
      toast.success(res.verdict === 'phishing' ? '⚠️ Phishing detected!' : '✅ Email looks safe');
    } catch (err: any) {
      toast.error(err?.message || 'Analysis failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-text-primary">Analyze Email</h2>
        <p className="text-sm text-text-muted mt-0.5">Paste or upload an email to detect phishing with AI</p>
      </div>

      <AnimatePresence mode="wait">
        {!result ? (
          <motion.div key="input" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
            <EmailInput onSubmit={handleSubmit} isLoading={loading} />
          </motion.div>
        ) : (
          <motion.div key="result" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
            <ScanResult result={result} onReset={() => setResult(null)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
