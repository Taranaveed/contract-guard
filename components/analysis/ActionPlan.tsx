import type { ActionItem } from '@/types/analysis';

interface ActionPlanProps {
  items: ActionItem[];
}

const priorityConfig = {
  IMMEDIATE: { dot: 'bg-accent', label: 'Immediate' },
  BEFORE_SIGNING: { dot: 'bg-warning', label: 'Before Signing' },
  OPTIONAL: { dot: 'bg-text-secondary', label: 'Optional' },
};

export function ActionPlan({ items }: ActionPlanProps) {
  if (items.length === 0) return null;

  const grouped = {
    IMMEDIATE: items.filter((i) => i.priority === 'IMMEDIATE'),
    BEFORE_SIGNING: items.filter((i) => i.priority === 'BEFORE_SIGNING'),
    OPTIONAL: items.filter((i) => i.priority === 'OPTIONAL'),
  };

  return (
    <div className="rounded-lg border border-border bg-card p-6 shadow-card">
      <h3 className="mb-4 text-lg font-semibold">Your Action Plan</h3>
      <div className="space-y-6">
        {(Object.keys(grouped) as Array<keyof typeof grouped>).map((priority) => {
          const groupItems = grouped[priority];
          if (groupItems.length === 0) return null;
          const config = priorityConfig[priority];

          return (
            <div key={priority}>
              <div className="mb-3 flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${config.dot}`} />
                <span className="text-sm font-bold uppercase tracking-wide">{config.label}</span>
              </div>
              <ul className="space-y-3 pl-5">
                {groupItems.map((item, i) => (
                  <li key={i} className="text-sm">
                    <p className="font-medium">{item.action}</p>
                    <p className="text-text-secondary">{item.reason}</p>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
