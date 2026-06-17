import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface VerdictPieChartProps {
  phishing: number;
  legitimate: number;
}

const COLORS = { phishing: '#EF4444', legitimate: '#22C55E' };

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3 py-2 text-sm">
      <p className="font-semibold text-text-primary">{payload[0].name}</p>
      <p className="text-text-secondary">{payload[0].value} scans</p>
    </div>
  );
};

export default function VerdictPieChart({ phishing, legitimate }: VerdictPieChartProps) {
  const data = [
    { name: 'Phishing',   value: phishing,   color: COLORS.phishing },
    { name: 'Legitimate', value: legitimate,  color: COLORS.legitimate },
  ].filter(d => d.value > 0);

  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-text-muted text-sm">
        No data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} cx="50%" cy="45%" innerRadius={55} outerRadius={80}
          paddingAngle={3} dataKey="value" strokeWidth={0}>
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color}
              style={{ filter: `drop-shadow(0 0 6px ${entry.color}60)` }} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend formatter={(v) => <span className="text-xs text-text-secondary">{v}</span>} />
      </PieChart>
    </ResponsiveContainer>
  );
}
