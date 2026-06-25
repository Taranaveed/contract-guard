import type { PositiveClause } from '@/types/analysis';
import { CheckCircle2 } from 'lucide-react';

interface PositiveClausesProps {
  clauses: PositiveClause[];
}

export function PositiveClauses({ clauses }: PositiveClausesProps) {
  if (clauses.length === 0) return null;

  return (
    <div>
      <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold">
        <CheckCircle2 className="h-5 w-5 text-safe" />
        What&apos;s Actually Good
      </h3>
      <div className="grid gap-4 md:grid-cols-2">
        {clauses.map((c, i) => (
          <div
            key={i}
            className="rounded-lg border border-safe/30 bg-safe/5 p-4 shadow-card"
          >
            <h4 className="mb-2 font-semibold text-safe">{c.clause_title}</h4>
            <p className="text-sm text-text-secondary">{c.plain_english}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
