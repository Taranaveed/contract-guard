'use client';

import type { Contract } from '@/types/analysis';
import { getRiskColor, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Eye, GitCompare, Trash2 } from 'lucide-react';
import Link from 'next/link';

interface ContractTableProps {
  contracts: Contract[];
  onDelete: (id: string) => void;
}

export function ContractTable({ contracts, onDelete }: ContractTableProps) {
  if (contracts.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-12 text-center shadow-card">
        <p className="mb-4 text-text-secondary">No contracts analyzed yet.</p>
        <Link href="/analyze">
          <Button>Analyze Your First Contract</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-background">
            <th className="px-4 py-3 text-left font-medium">Name</th>
            <th className="px-4 py-3 text-left font-medium">Type</th>
            <th className="px-4 py-3 text-left font-medium">Date</th>
            <th className="px-4 py-3 text-left font-medium">Risk Score</th>
            <th className="px-4 py-3 text-left font-medium">Risk Level</th>
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {contracts.map((contract) => (
            <tr key={contract.id} className="border-b border-border last:border-0">
              <td className="px-4 py-3 font-medium">{contract.file_name}</td>
              <td className="px-4 py-3 capitalize text-text-secondary">
                {contract.contract_type || 'Auto'}
              </td>
              <td className="px-4 py-3 text-text-secondary">
                {formatDate(contract.created_at)}
              </td>
              <td className="px-4 py-3">
                <span
                  className="font-bold"
                  style={{ color: getRiskColor(contract.overall_risk_score) }}
                >
                  {contract.overall_risk_score}
                </span>
              </td>
              <td className="px-4 py-3">
                <span className="rounded-md bg-background px-2 py-0.5 text-xs font-medium">
                  {contract.risk_level}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  <Link href={`/analyze?contractId=${contract.id}`}>
                    <Button variant="ghost" size="icon" title="View Report">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href={`/compare?contractId=${contract.id}`}>
                    <Button variant="ghost" size="icon" title="Compare">
                      <GitCompare className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Delete"
                    onClick={() => onDelete(contract.id)}
                  >
                    <Trash2 className="h-4 w-4 text-accent" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
