import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { modelApi } from '@/utils/api';
import type { ModelMetrics } from '@/types/analysis';

function MetricCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="glass-card p-5 text-center">
      <p className="text-xs text-text-muted uppercase tracking-widest mb-2">{label}</p>
      <p className="text-3xl font-display font-bold" style={{ color }}>{value}</p>
    </div>
  );
}

export default function ModelPage() {
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    modelApi.getMetrics().then(setMetrics).catch(()=>{}).finally(()=>setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="spinner"/></div>;
  if (!metrics) return <div className="text-text-muted text-center py-16">Could not load model metrics.</div>;

  const cm = metrics.confusion_matrix;
  const isNotTrained = metrics.accuracy === 0;

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-2xl font-display font-bold text-text-primary">Model Evaluation</h2>
        <p className="text-sm text-text-muted">Version: <span className="font-mono text-brand-primary">{metrics.model_version}</span></p>
      </div>

      {isNotTrained && (
        <div className="glass-card p-5 border border-status-warning/30 bg-status-warning-dim">
          <p className="text-sm text-status-warning font-semibold">⚠️ Model not trained yet</p>
          <p className="text-xs text-status-warning/80 mt-1">
            Run <span className="font-mono bg-bg-primary px-1.5 py-0.5 rounded">cd ml && python src/training/train.py</span> to train the model and unlock these metrics.
          </p>
        </div>
      )}

      {/* Core metrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <MetricCard label="Accuracy"  value={`${(metrics.accuracy*100).toFixed(1)}%`}  color="#38BDF8" />
        <MetricCard label="Precision" value={`${(metrics.precision*100).toFixed(1)}%`} color="#22D3EE" />
        <MetricCard label="Recall"    value={`${(metrics.recall*100).toFixed(1)}%`}    color="#22C55E" />
        <MetricCard label="F1 Score"  value={`${(metrics.f1_score*100).toFixed(1)}%`}  color="#A78BFA" />
        <MetricCard label="ROC-AUC"   value={`${(metrics.roc_auc*100).toFixed(1)}%`}   color="#F59E0B" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Confusion matrix */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-text-primary mb-4">Confusion Matrix</h3>
          <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
            {[
              { label:'True Negative', value: cm.true_negative,  color:'#22C55E', sub:'Correctly safe' },
              { label:'False Positive', value: cm.false_positive, color:'#F59E0B', sub:'Wrongly flagged' },
              { label:'False Negative', value: cm.false_negative, color:'#EF4444', sub:'Missed phishing' },
              { label:'True Positive',  value: cm.true_positive,  color:'#22C55E', sub:'Correctly caught' },
            ].map(({ label, value, color, sub }) => (
              <div key={label} className="p-4 rounded-xl bg-bg-primary border border-border text-center">
                <p className="text-2xl font-bold font-mono" style={{ color }}>{value}</p>
                <p className="text-xs font-semibold text-text-primary mt-1">{label}</p>
                <p className="text-xs text-text-muted">{sub}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 text-center text-xs text-text-muted">
            Training: {metrics.training_samples.toLocaleString()} · Test: {metrics.test_samples.toLocaleString()} samples
          </div>
        </div>

        {/* Feature importance */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-text-primary mb-4">Top Feature Importance</h3>
          {metrics.feature_importance.length === 0 ? (
            <div className="text-center py-8 text-text-muted text-sm">Train the model to see feature importance</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={metrics.feature_importance.slice(0,10)} layout="vertical" margin={{left:10,right:10}}>
                <XAxis type="number" tick={{fill:'#64748B',fontSize:10}} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="feature" tick={{fill:'#94A3B8',fontSize:10}} tickLine={false} axisLine={false} width={80} />
                <Tooltip formatter={(v:any) => v.toFixed(4)} contentStyle={{background:'#1E293B',border:'1px solid #1E293B',borderRadius:8}} />
                <Bar dataKey="importance" radius={[0,4,4,0]}>
                  {metrics.feature_importance.slice(0,10).map((_,i) => (
                    <Cell key={i} fill={`hsl(${200 - i*8},80%,60%)`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
