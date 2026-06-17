import { useEffect, useState, useCallback } from 'react';
import { dashboardApi } from '@/utils/api';
import type { DashboardStats } from '@/types/analysis';

interface DashboardData {
  stats: DashboardStats | null;
  charts: any;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

const EMPTY_STATS: DashboardStats = {
  total_scans: 0, phishing_count: 0, legitimate_count: 0,
  avg_risk_score: 0, scans_today: 0, scans_this_week: 0, phishing_rate: 0,
};

const EMPTY_CHARTS = { time_series: [], verdict_distribution: {}, risk_distribution: {} };

export function useDashboard(days = 30): DashboardData {
  const [stats, setStats]   = useState<DashboardStats | null>(null);
  const [charts, setCharts] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, c] = await Promise.all([
        dashboardApi.getStats(),
        dashboardApi.getCharts(days),
      ]);
      setStats(s);
      setCharts(c);
    } catch (err: any) {
      setError(err?.message || 'Failed to load dashboard');
      setStats(EMPTY_STATS);
      setCharts(EMPTY_CHARTS);
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => { fetch(); }, [fetch]);

  return { stats, charts, loading, error, refetch: fetch };
}
