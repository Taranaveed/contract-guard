'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Contract } from '@/types/analysis';

interface ContractsResponse {
  contracts: Contract[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function useContracts(params?: {
  page?: number;
  riskLevel?: string;
  contractType?: string;
  search?: string;
  sortBy?: 'date' | 'risk_score';
}) {
  const [data, setData] = useState<ContractsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchContracts = useCallback(async () => {
    setLoading(true);
    try {
      const searchParams = new URLSearchParams();
      if (params?.page) searchParams.set('page', String(params.page));
      if (params?.riskLevel) searchParams.set('riskLevel', params.riskLevel);
      if (params?.contractType) searchParams.set('contractType', params.contractType);
      if (params?.search) searchParams.set('search', params.search);
      if (params?.sortBy) searchParams.set('sortBy', params.sortBy);

      const response = await fetch(`/api/contracts?${searchParams}`);
      if (!response.ok) throw new Error('Failed to fetch contracts');

      const json = await response.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [params?.page, params?.riskLevel, params?.contractType, params?.search, params?.sortBy]);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  const deleteContract = async (id: string) => {
    const response = await fetch(`/api/contracts/${id}`, { method: 'DELETE' });
    if (response.ok) fetchContracts();
  };

  return { data, loading, error, refetch: fetchContracts, deleteContract };
}
