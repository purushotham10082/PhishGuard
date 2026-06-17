import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RiSearchLine, RiDeleteBinLine, RiDownloadLine, RiFilterLine } from 'react-icons/ri';
import { VerdictBadge, RiskBadge, ConfidenceBadge } from '@/components/ui/Badges';
import EmptyState from '@/components/ui/EmptyState';
import { historyApi } from '@/utils/api';
import { formatDate, formatRelativeDate } from '@/utils/helpers';
import toast from 'react-hot-toast';

export default function HistoryPage() {
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [verdict, setVerdict] = useState('');
  const [loading, setLoading] = useState(true);
  const pageSize = 15;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await historyApi.list(page, pageSize, search || undefined, verdict || undefined);
      setItems(data.items); setTotal(data.total);
    } catch { toast.error('Failed to load history'); }
    finally { setLoading(false); }
  }, [page, search, verdict]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this scan?')) return;
    try {
      await historyApi.delete(id);
      toast.success('Scan deleted');
      load();
    } catch { toast.error('Delete failed'); }
  };

  const exportCSV = () => {
    const header = 'ID,Verdict,Risk Score,Risk Level,Confidence,Scanned At,Preview\n';
    const rows = items.map(i =>
      `${i.id},${i.verdict},${i.risk_score},${i.risk_level},${(i.confidence*100).toFixed(1)}%,${i.scanned_at},"${i.email_preview.replace(/"/g,'""')}"`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'phishguard-history.csv'; a.click();
  };

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-text-primary">Scan History</h2>
          <p className="text-sm text-text-muted">{total.toLocaleString()} total scans</p>
        </div>
        <button onClick={exportCSV} className="btn-secondary text-sm">
          <RiDownloadLine /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search emails…" className="input-field pl-9" />
        </div>
        <div className="relative">
          <RiFilterLine className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <select value={verdict} onChange={e => { setVerdict(e.target.value); setPage(1); }}
            className="input-field pl-9 pr-8 appearance-none cursor-pointer min-w-36">
            <option value="">All verdicts</option>
            <option value="phishing">Phishing</option>
            <option value="legitimate">Legitimate</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48"><div className="spinner" /></div>
        ) : items.length === 0 ? (
          <EmptyState icon="🔍" title="No scans found"
            description={search || verdict ? 'Try different filters' : 'Analyze your first email to see history here'} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Verdict','Risk','Confidence','Preview','Date',''].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item, i) => (
                  <motion.tr key={item.id} initial={{ opacity:0, y:4 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.02 }}
                    className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3"><VerdictBadge verdict={item.verdict} size="sm" /></td>
                    <td className="px-4 py-3"><RiskBadge level={item.risk_level} /></td>
                    <td className="px-4 py-3"><ConfidenceBadge value={item.confidence} /></td>
                    <td className="px-4 py-3 max-w-xs">
                      <p className="text-text-secondary text-xs truncate">{item.email_preview}</p>
                      {item.subject && <p className="text-text-muted text-xs truncate">Sub: {item.subject}</p>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="text-xs text-text-secondary">{formatDate(item.scanned_at)}</p>
                      <p className="text-xs text-text-muted">{formatRelativeDate(item.scanned_at)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleDelete(item.id)}
                        className="p-1.5 rounded-lg text-text-muted hover:text-status-danger hover:bg-status-danger-dim transition-colors">
                        <RiDeleteBinLine />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button disabled={page===1} onClick={()=>setPage(p=>p-1)} className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">Prev</button>
          <span className="text-xs text-text-muted font-mono">Page {page} of {totalPages}</span>
          <button disabled={page===totalPages} onClick={()=>setPage(p=>p+1)} className="btn-secondary text-xs px-3 py-1.5 disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  );
}
