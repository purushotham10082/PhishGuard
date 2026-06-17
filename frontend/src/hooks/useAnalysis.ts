import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { analysisApi } from '@/utils/api';
import { useAnalysisStore } from '@/store/analysisStore';
import type { ScanResponse } from '@/types/analysis';

export function useAnalysis() {
  const [result, setResult] = useState<ScanResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { addToHistory } = useAnalysisStore();

  const analyze = useCallback(async (
    content: string,
    source: 'paste' | 'txt' | 'eml',
    filename?: string
  ) => {
    setLoading(true);
    setError(null);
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
      const msg = res.verdict === 'phishing'
        ? `⚠️ Phishing detected! Risk: ${res.risk_score.toFixed(0)}/100`
        : `✅ Email looks legitimate (${res.risk_score.toFixed(0)}/100)`;
      toast.success(msg);
      return res;
    } catch (err: any) {
      const msg = err?.message || 'Analysis failed';
      setError(msg);
      toast.error(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, [addToHistory]);

  const analyzeFile = useCallback(async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const res = await analysisApi.analyzeFile(file);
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
      return res;
    } catch (err: any) {
      const msg = err?.message || 'File analysis failed';
      setError(msg);
      toast.error(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, [addToHistory]);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { result, loading, error, analyze, analyzeFile, reset };
}
