import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  RiMailLine, RiAlertLine, RiShieldCheckLine,
  RiBarChartLine, RiScanLine, RiArrowRightLine,
} from 'react-icons/ri';
import StatCard from '@/components/ui/StatCard';
import VerdictPieChart from '@/components/charts/VerdictPieChart';
import ScanTrendChart from '@/components/charts/ScanTrendChart';
import RiskBarChart from '@/components/charts/RiskBarChart';
import { VerdictBadge, RiskBadge } from '@/components/ui/Badges';
import { dashboardApi, historyApi } from '@/utils/api';
import { formatRelativeDate, formatNumber } from '@/utils/helpers';
import type { DashboardStats } from '@/types/analysis';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [charts, setCharts] = useState<any>(null);
  const [recent, setRecent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, c, h] = await Promise.all([
          dashboardApi.getStats(),
          dashboardApi.getCharts(30),
          historyApi.list(1, 5),
        ]);
        setStats(s); setCharts(c); setRecent(h.items || []);
      } catch {
        setStats({ total_scans:0, phishing_count:0, legitimate_count:0, avg_risk_score:0, scans_today:0, scans_this_week:0, phishing_rate:0 });
        setCharts({ time_series:[], verdict_distribution:{}, risk_distribution:{} });
      } finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="spinner" /></div>;

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-text-primary">Security Overview</h2>
          <p className="text-sm text-text-muted mt-0.5">Real-time phishing threat intelligence</p>
        </div>
        <Link to="/analyze" className="btn-primary"><RiScanLine /> Analyze Email</Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Scans" value={formatNumber(stats?.total_scans ?? 0)} subtitle={`${stats?.scans_today ?? 0} today`} icon={<RiMailLine />} delay={0} />
        <StatCard title="Phishing Detected" value={formatNumber(stats?.phishing_count ?? 0)} subtitle={`${((stats?.phishing_rate ?? 0)*100).toFixed(1)}% of total`} icon={<RiAlertLine />} variant="danger" delay={0.05} />
        <StatCard title="Safe Emails" value={formatNumber(stats?.legitimate_count ?? 0)} subtitle="Verified legitimate" icon={<RiShieldCheckLine />} variant="success" delay={0.1} />
        <StatCard title="Avg Risk Score" value={`${(stats?.avg_risk_score ?? 0).toFixed(1)}`} subtitle="Out of 100" icon={<RiBarChartLine />} variant="warning" delay={0.15} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }} className="glass-card p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold text-text-primary mb-4">Scan Activity (30 days)</h3>
          <ScanTrendChart data={charts?.time_series ?? []} />
        </motion.div>
        <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.25 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-text-primary mb-4">Verdict Distribution</h3>
          <VerdictPieChart phishing={charts?.verdict_distribution?.phishing ?? 0} legitimate={charts?.verdict_distribution?.legitimate ?? 0} />
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-text-primary mb-4">Risk Distribution</h3>
          <RiskBarChart distribution={charts?.risk_distribution ?? {}} />
        </motion.div>
        <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.35 }} className="glass-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-text-primary">Recent Scans</h3>
            <Link to="/history" className="text-xs text-brand-primary hover:underline flex items-center gap-1">View all <RiArrowRightLine /></Link>
          </div>
          {recent.length === 0 ? (
            <div className="text-center py-8 text-text-muted text-sm">
              No scans yet. <Link to="/analyze" className="text-brand-primary hover:underline">Analyze your first email →</Link>
            </div>
          ) : (
            <div className="space-y-2">
              {recent.map((item) => (
                <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl bg-bg-primary/50 border border-border">
                  <VerdictBadge verdict={item.verdict} size="sm" />
                  <p className="flex-1 text-xs text-text-secondary truncate">{item.email_preview}</p>
                  <RiskBadge level={item.risk_level} />
                  <span className="text-xs text-text-muted whitespace-nowrap">{formatRelativeDate(item.scanned_at)}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
