'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { StatsRow } from '@/components/dashboard/StatsRow';
import { ContractTable } from '@/components/dashboard/ContractTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useContracts } from '@/hooks/useContracts';
import { Plus, Search } from 'lucide-react';

export default function DashboardPage() {
  const [search, setSearch] = useState('');
  const [riskLevel, setRiskLevel] = useState<string>('');
  const [sortBy, setSortBy] = useState<'date' | 'risk_score'>('date');

  const { data, loading, deleteContract } = useContracts({
    search: search || undefined,
    riskLevel: riskLevel && riskLevel !== 'all' ? riskLevel : undefined,
    sortBy,
  });

  const contracts = data?.contracts || [];

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Dashboard</h1>
            <p className="text-text-secondary">Your contract analysis history</p>
          </div>
          <Link href="/analyze">
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Quick Analyze
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center text-text-secondary">Loading...</div>
        ) : (
          <>
            <div className="mb-8">
              <StatsRow contracts={contracts} />
            </div>

            <div className="mb-6 flex flex-wrap gap-4">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
                <Input
                  placeholder="Search by filename..."
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Select value={riskLevel} onValueChange={setRiskLevel}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Risk Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="LOW">Low</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HIGH">High</SelectItem>
                  <SelectItem value="CRITICAL">Critical</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as 'date' | 'risk_score')}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Date</SelectItem>
                  <SelectItem value="risk_score">Risk Score</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <ContractTable contracts={contracts} onDelete={deleteContract} />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
