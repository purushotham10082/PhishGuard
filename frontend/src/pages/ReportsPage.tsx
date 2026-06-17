import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RiDownloadLine, RiFilePdfLine, RiFileTextLine } from 'react-icons/ri';
import { VerdictBadge, RiskBadge } from '@/components/ui/Badges';
import { historyApi } from '@/utils/api';
import { formatDate } from '@/utils/helpers';
import toast from 'react-hot-toast';

async function generatePDF(item: any) {
  const { jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;

  const doc = new jsPDF();
  const cyan = [56, 189, 248];
  const dark = [15, 23, 42];
  const red  = [239, 68, 68];
  const green= [34, 197, 94];

  // Header
  doc.setFillColor(...(dark as [number,number,number]));
  doc.rect(0,0,210,40,'F');
  doc.setTextColor(...(cyan as [number,number,number]));
  doc.setFontSize(20); doc.setFont('helvetica','bold');
  doc.text('PhishGuard', 14, 18);
  doc.setFontSize(10); doc.setFont('helvetica','normal');
  doc.setTextColor(200,200,200);
  doc.text('AI-Powered Phishing Detection Report', 14, 28);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 35);

  // Verdict banner
  const isPhishing = item.verdict === 'phishing';
  doc.setFillColor(...((isPhishing ? red : green) as [number,number,number]));
  doc.rect(0,42,210,18,'F');
  doc.setTextColor(255,255,255);
  doc.setFontSize(13); doc.setFont('helvetica','bold');
  doc.text(`VERDICT: ${item.verdict.toUpperCase()}`, 14, 54);
  doc.text(`Risk Score: ${item.risk_score.toFixed(1)}/100`, 140, 54);

  // Details table
  doc.setTextColor(30,30,30);
  autoTable(doc, {
    startY: 68,
    head: [['Field','Value']],
    body: [
      ['Scan ID',       item.id],
      ['Risk Level',    item.risk_level.toUpperCase()],
      ['Confidence',    `${(item.confidence*100).toFixed(1)}%`],
      ['Scanned At',    formatDate(item.scanned_at)],
      ['Processing',    `${item.processing_time_ms}ms`],
      ['Subject',       item.subject || 'N/A'],
    ],
    headStyles: { fillColor: cyan as [number,number,number], textColor:[15,23,42] },
    alternateRowStyles: { fillColor:[245,248,255] },
  });

  const y = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(10); doc.setFont('helvetica','bold'); doc.setTextColor(30,30,30);
  doc.text('Email Preview:', 14, y);
  doc.setFont('helvetica','normal'); doc.setFontSize(9);
  const lines = doc.splitTextToSize(item.email_preview, 180);
  doc.text(lines.slice(0,8), 14, y+7);

  // Footer
  doc.setFontSize(8); doc.setTextColor(150,150,150);
  doc.text('PhishGuard v1.0 — For security review purposes only', 14, 285);

  doc.save(`phishguard-report-${item.id.slice(0,8)}.pdf`);
}

export default function ReportsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState<string|null>(null);

  useEffect(() => {
    historyApi.list(1, 50).then(d => setItems(d.items)).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  const handlePDF = async (item: any) => {
    setGenerating(item.id);
    try { await generatePDF(item); toast.success('PDF downloaded'); }
    catch { toast.error('PDF generation failed'); }
    finally { setGenerating(null); }
  };

  const exportAll = () => {
    const header = 'ID,Verdict,Risk Score,Risk Level,Confidence,Scanned At\n';
    const rows = items.map(i => `${i.id},${i.verdict},${i.risk_score},${i.risk_level},${(i.confidence*100).toFixed(1)}%,${i.scanned_at}`).join('\n');
    const blob = new Blob([header+rows],{type:'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download='phishguard-all-reports.csv'; a.click();
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-text-primary">Reports</h2>
          <p className="text-sm text-text-muted">Download PDF reports for individual scans</p>
        </div>
        <button onClick={exportAll} className="btn-secondary text-sm"><RiFileTextLine /> Export All CSV</button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48"><div className="spinner"/></div>
      ) : items.length === 0 ? (
        <div className="glass-card p-16 text-center text-text-muted">
          <RiFilePdfLine className="text-4xl mx-auto mb-3 opacity-40" />
          <p>No scans available. Analyze an email first.</p>
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {['Scan ID','Verdict','Risk','Score','Date','Report'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item, i) => (
                  <motion.tr key={item.id} initial={{opacity:0}} animate={{opacity:1}} transition={{delay:i*0.02}}
                    className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-text-muted">{item.id.slice(0,12)}…</td>
                    <td className="px-4 py-3"><VerdictBadge verdict={item.verdict} size="sm" /></td>
                    <td className="px-4 py-3"><RiskBadge level={item.risk_level} /></td>
                    <td className="px-4 py-3 font-mono font-semibold text-text-primary">{item.risk_score.toFixed(1)}</td>
                    <td className="px-4 py-3 text-xs text-text-secondary whitespace-nowrap">{formatDate(item.scanned_at)}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => handlePDF(item)} disabled={generating === item.id}
                        className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5">
                        {generating === item.id ? <div className="spinner" style={{width:12,height:12}} /> : <RiDownloadLine />}
                        PDF
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
