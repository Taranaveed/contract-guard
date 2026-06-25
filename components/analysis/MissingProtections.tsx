import type { MissingProtection } from '@/types/analysis';
import { ShieldAlert } from 'lucide-react';

interface MissingProtectionsProps {
  protections: MissingProtection[];
}

export function MissingProtections({ protections }: MissingProtectionsProps) {
  if (protections.length === 0) return null;

  return (
    <div>
      <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold">
        <ShieldAlert className="h-5 w-5 text-warning" />
        Missing Protections
      </h3>
      <div className="grid gap-4 md:grid-cols-2">
        {protections.map((p, i) => (
          <div
            key={i}
            className="rounded-lg border border-warning/30 bg-warning/5 p-4 shadow-card"
          >
            <h4 className="mb-2 font-semibold text-warning">{p.protection_name}</h4>
            <p className="mb-3 text-sm text-text-secondary">{p.why_it_matters}</p>
            <div className="rounded-md bg-card p-3">
              <p className="mb-1 text-xs font-bold uppercase text-text-secondary">Suggested addition:</p>
              <p className="font-mono text-xs">{p.suggested_addition}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
