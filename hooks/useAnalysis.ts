'use client';

import { useState, useCallback } from 'react';
import type { AnalysisResult, ContractType } from '@/types/analysis';
import { generateSessionId } from '@/lib/utils';
import { analytics } from '@/lib/analytics';

const LOADING_MESSAGES = [
  'Reading your contract...',
  'Identifying clause types...',
  'Scoring risk levels...',
  'Generating plain-English explanations...',
  'Building your action plan...',
];

export function useAnalysis() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [contractId, setContractId] = useState<string | null>(null);
  const [isLimited, setIsLimited] = useState(false);

  const analyze = useCallback(
    async (params: {
      text?: string;
      file?: File;
      contractType: ContractType;
      saveToHistory?: boolean;
    }) => {
      setIsAnalyzing(true);
      setError(null);
      setResult(null);

      let messageIndex = 0;
      const messageInterval = setInterval(() => {
        messageIndex = (messageIndex + 1) % LOADING_MESSAGES.length;
        setLoadingMessage(LOADING_MESSAGES[messageIndex]);
      }, 2000);

      try {
        const body: Record<string, unknown> = {
          contractType: params.contractType,
          sessionId: generateSessionId(),
          saveToHistory: params.saveToHistory ?? false,
        };

        if (params.text) {
          body.text = params.text;
        } else if (params.file) {
          const buffer = await params.file.arrayBuffer();
          const base64 = btoa(
            new Uint8Array(buffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
          );
          const ext = params.file.name.split('.').pop()?.toLowerCase();
          body.fileBase64 = base64;
          body.fileType = ext;
          body.fileName = params.file.name;

          analytics.track('contract_uploaded', {
            fileType: ext,
            contractType: params.contractType,
          });
        }

        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });

        const data = await response.json();

        if (!response.ok) {
          if (data.analysis && data.code === 'NOT_A_CONTRACT') {
            setResult(data.analysis);
          }
          throw new Error(data.error || 'Analysis failed');
        }

        setResult(data.analysis);
        setContractId(data.contractId || null);
        setIsLimited(data.isLimited || false);

        analytics.track('analysis_complete', {
          riskScore: data.analysis.overall_risk_score,
          riskLevel: data.analysis.risk_level,
          clauseCount: data.analysis.flagged_clauses?.length || 0,
          contractType: params.contractType,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Analysis failed');
      } finally {
        clearInterval(messageInterval);
        setIsAnalyzing(false);
      }
    },
    []
  );

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setContractId(null);
    setIsLimited(false);
  }, []);

  return {
    analyze,
    reset,
    isAnalyzing,
    loadingMessage,
    result,
    error,
    contractId,
    isLimited,
  };
}
