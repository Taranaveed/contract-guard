import type { ScoreBreakdown } from '@/types/analysis';
import { getRiskColor } from '@/lib/utils';

interface ScoreBreakdownProps {
  breakdown: ScoreBreakdown;
}

export function ScoreBreakdownChart({ breakdown }: ScoreBreakdownProps) {
  const items = breakdown.items || [];
  const total = breakdown.total || items.reduce((s, i) => s + i.points, 0);

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-6 shadow-card">
        <h3 className="mb-4 text-lg font-semibold">Score Breakdown</h3>
        <p className="text-sm text-text-secondary">No individual risk contributions recorded.</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card p-6 shadow-card">
      <h3 className="mb-4 text-lg font-semibold">Score Breakdown</h3>

      <div className="mb-4 flex h-8 overflow-hidden rounded-md">
        {items.map((item, i) => {
          const width = total > 0 ? (item.points / total) * 100 : 0;
          const hue = 0 + (item.points / 25) * 60;
          return (
            <div
              key={i}
              className="transition-all"
              style={{
                width: `${width}%`,
                backgroundColor: getRiskColor(Math.min(100, item.points * 4)),
                minWidth: width > 0 ? '4px' : '0',
              }}
              title={`${item.reason}: +${item.points}`}
            />
          );
        })}
      </div>

      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <span className="text-text-secondary">{item.reason}</span>
            <span className="font-medium text-accent">+{item.points}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
