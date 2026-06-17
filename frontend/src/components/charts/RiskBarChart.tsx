import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface RiskBarChartProps {
  distribution: Record<string, number>;
}

const RISK_COLORS: Record<string, string> = {
  low: '#22C55E', medium: '#F59E0B', high: '#F97316', critical: '#EF4444',
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3 py-2 text-xs">
      <p className="text-text-muted capitalize">{label}</p>
      <p className="font-semibold text-text-primary">{payload[0].value} emails</p>
    </div>
  );
};

export default function RiskBarChart({ distribution }: RiskBarChartProps) {
  const data = ['low', 'medium', 'high', 'critical'].map(level => ({
    level: level.charAt(0).toUpperCase() + level.slice(1),
    count: distribution[level] ?? 0,
    color: RISK_COLORS[level],
  }));

  if (data.every(d => d.count === 0)) {
    return <div className="h-48 flex items-center justify-center text-text-muted text-sm">No data yet</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
        <XAxis dataKey="level" tick={{ fill: '#64748B', fontSize: 11 }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fill: '#64748B', fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
        <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color}
              style={{ filter: `drop-shadow(0 0 4px ${entry.color}50)` }} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
