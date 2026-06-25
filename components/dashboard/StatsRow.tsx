import type { Contract } from '@/types/analysis';
import { getRiskColor } from '@/lib/utils';
import { FileText, TrendingUp, AlertTriangle, DollarSign } from 'lucide-react';

interface StatsRowProps {
  contracts: Contract[];
}

export function StatsRow({ contracts }: StatsRowProps) {
  const total = contracts.length;
  const avgScore =
    total > 0
      ? Math.round(contracts.reduce((s, c) => s + c.overall_risk_score, 0) / total)
      : 0;
  const highest = total > 0
    ? contracts.reduce((max, c) => (c.overall_risk_score > max.overall_risk_score ? c : max))
    : null;
  const highRiskClauses = contracts.reduce((s, c) => s + (c.flagged_clauses_count || 0), 0);
  const moneySaved = highRiskClauses * 200;

  const stats = [
    {
      label: 'Total Contracts',
      value: total.toString(),
      icon: FileText,
      color: '#0F1923',
    },
    {
      label: 'Average Risk Score',
      value: avgScore.toString(),
      icon: TrendingUp,
      color: getRiskColor(avgScore),
    },
    {
      label: 'Highest Risk',
      value: highest ? `${highest.overall_risk_score}` : '—',
      sub: highest?.file_name,
      icon: AlertTriangle,
      color: highest ? getRiskColor(highest.overall_risk_score) : '#6B7280',
    },
    {
      label: 'Money Potentially Saved',
      value: `$${moneySaved.toLocaleString()}`,
      icon: DollarSign,
      color: '#2ECC71',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-lg border border-border bg-card p-6 shadow-card">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm text-text-secondary">{stat.label}</span>
            <stat.icon className="h-5 w-5 text-text-secondary" />
          </div>
          <p className="text-3xl font-extrabold" style={{ color: stat.color }}>
            {stat.value}
          </p>
          {stat.sub && (
            <p className="mt-1 truncate text-xs text-text-secondary">{stat.sub}</p>
          )}
        </div>
      ))}
    </div>
  );
}
