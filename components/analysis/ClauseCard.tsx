'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, AlertTriangle, Lightbulb } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { FlaggedClause } from '@/types/analysis';
import { analytics } from '@/lib/analytics';
import { cn } from '@/lib/utils';

interface ClauseCardProps {
  clause: FlaggedClause;
  isLimited?: boolean;
}

const riskColors = {
  HIGH: 'text-accent bg-accent/10 border-accent/20',
  MEDIUM: 'text-warning bg-warning/10 border-warning/20',
  LOW: 'text-text-secondary bg-background border-border',
};

const riskDots = {
  HIGH: '🔴',
  MEDIUM: '🟡',
  LOW: '🟢',
};

export function ClauseCard({ clause, isLimited }: ClauseCardProps) {
  const [expanded, setExpanded] = useState(false);

  const handleExpand = () => {
    setExpanded(!expanded);
    if (!expanded) {
      analytics.track('clause_expanded', {
        clauseId: clause.id,
        riskLevel: clause.risk_level,
      });
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4">
          <div className="flex items-center gap-2">
            <span>{riskDots[clause.risk_level]}</span>
            <span className={cn('rounded-md border px-2 py-0.5 text-xs font-bold', riskColors[clause.risk_level])}>
              {clause.risk_level} RISK
            </span>
            <span className="font-semibold">{clause.clause_title}</span>
          </div>
          <span className="text-sm font-medium text-accent">+{clause.risk_score_contribution} pts</span>
        </div>

        <div className="p-4">
          <p className="mb-3 text-xs text-text-secondary">Location: {clause.location}</p>

          <div className="mb-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-text-secondary">
              What the contract says:
            </p>
            <blockquote className="rounded-md bg-background p-3 font-mono text-sm leading-relaxed">
              {clause.exact_quote}
            </blockquote>
          </div>

          <div className="mb-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-text-secondary">
              What this actually means:
            </p>
            <p className="text-sm leading-relaxed">{clause.plain_english}</p>
          </div>

          <div className="mb-4 rounded-md border border-warning/30 bg-warning/5 p-3">
            <p className="mb-1 flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-warning">
              <AlertTriangle className="h-3 w-3" /> Real world scenario:
            </p>
            <p className="text-sm">{clause.real_world_scenario}</p>
          </div>

          {!isLimited && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleExpand}
                className="mb-2 w-full justify-between"
              >
                How to fix it
                {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>

              {expanded && (
                <div className="space-y-3 rounded-md bg-background p-3">
                  <div>
                    <p className="mb-1 text-xs font-bold uppercase text-text-secondary">Suggested rewrite:</p>
                    <p className="font-mono text-sm">{clause.suggested_rewrite}</p>
                  </div>
                  <div className="rounded-md border border-safe/30 bg-safe/5 p-3">
                    <p className="mb-1 flex items-center gap-1 text-xs font-bold uppercase text-safe">
                      <Lightbulb className="h-3 w-3" /> Negotiation tip:
                    </p>
                    <p className="text-sm">{clause.negotiation_tip}</p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
