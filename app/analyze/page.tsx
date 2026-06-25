'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { DropZone } from '@/components/upload/DropZone';
import { ContractTypeSelect } from '@/components/upload/ContractTypeSelect';
import { RiskGauge } from '@/components/analysis/RiskGauge';
import { ClauseCard } from '@/components/analysis/ClauseCard';
import { ScoreBreakdownChart } from '@/components/analysis/ScoreBreakdown';
import { MissingProtections } from '@/components/analysis/MissingProtections';
import { PositiveClauses } from '@/components/analysis/PositiveClauses';
import { ActionPlan } from '@/components/analysis/ActionPlan';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useAnalysis } from '@/hooks/useAnalysis';
import { SAMPLE_ANALYSIS } from '@/lib/sample-analysis';
import { DISCLAIMER } from '@/lib/utils';
import { analytics } from '@/lib/analytics';
import type { ContractType } from '@/types/analysis';
import {
  Download,
  GitCompare,
  Scale,
  Lock,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

function AnalyzeContent() {
  const searchParams = useSearchParams();
  const isSample = searchParams.get('sample') === 'true';
  const contractIdParam = searchParams.get('contractId');

  const { analyze, reset, isAnalyzing, loadingMessage, result, error, contractId, isLimited } =
    useAnalysis();

  const [contractType, setContractType] = useState<ContractType>('auto');
  const [file, setFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [saveToHistory, setSaveToHistory] = useState(false);
  const [activeTab, setActiveTab] = useState('upload');

  useEffect(() => {
    if (isSample) {
      // Sample mode handled by showing sample on first render via separate state
    }
    if (contractIdParam) {
      fetch(`/api/contracts/${contractIdParam}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.contract) {
            // Would set result from saved contract - for now redirect works
          }
        })
        .catch(() => {});
    }
  }, [isSample, contractIdParam]);

  const displayResult = isSample && !result ? SAMPLE_ANALYSIS : result;
  const showResults = !!displayResult;

  const handleAnalyze = () => {
    if (activeTab === 'paste' && pastedText.trim()) {
      analyze({ text: pastedText, contractType, saveToHistory });
    } else if (file) {
      analyze({ file, contractType, saveToHistory });
    }
  };

  const handleExport = async () => {
    if (!displayResult) return;
    analytics.track('report_exported', { contractId: contractId || 'anonymous' });

    const response = await fetch('/api/export-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contractId,
        analysisResult: displayResult,
        fileName: file?.name || 'Contract Analysis',
      }),
    });

    if (response.ok) {
      const html = await response.text();
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'contractguard-report.html';
      a.click();
    }
  };

  const riskBadgeColors = {
    LOW: 'bg-safe/10 text-safe border-safe/30',
    MEDIUM: 'bg-warning/10 text-warning border-warning/30',
    HIGH: 'bg-orange-500/10 text-orange-600 border-orange-500/30',
    CRITICAL: 'bg-accent/10 text-accent border-accent/30',
  };

  if (showResults && displayResult) {
    const sortedClauses = [...displayResult.flagged_clauses].sort((a, b) => {
      const order = { HIGH: 0, MEDIUM: 1, LOW: 2 };
      return order[a.risk_level] - order[b.risk_level];
    });

    return (
      <>
        <Header />
        <main className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
          <div className="mb-6 flex items-center justify-between">
            <Button variant="outline" onClick={() => { reset(); window.history.replaceState({}, '', '/analyze'); }}>
              ← Analyze Another
            </Button>
            {isLimited && (
              <Link href="/pricing">
                <Button variant="destructive" size="sm">
                  Upgrade for Full Report
                </Button>
              </Link>
            )}
          </div>

          {/* Section A — Risk Dashboard */}
          <div className="mb-8 rounded-lg border border-border bg-card p-8 text-center shadow-card">
            <RiskGauge score={displayResult.overall_risk_score} size={220} />
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <span
                className={cn(
                  'rounded-full border px-4 py-1 text-sm font-bold',
                  riskBadgeColors[displayResult.risk_level]
                )}
              >
                {displayResult.risk_level} RISK
              </span>
              <span className="rounded-full border border-border bg-background px-4 py-1 text-sm">
                Favors: {displayResult.who_does_this_favor}
              </span>
            </div>
            <p className="mx-auto mt-6 max-w-2xl text-text-secondary">
              {displayResult.executive_summary}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button onClick={handleExport}>
                <Download className="mr-2 h-4 w-4" /> Download PDF Report
              </Button>
              <Link href="/compare">
                <Button variant="outline">
                  <GitCompare className="mr-2 h-4 w-4" /> Compare Version
                </Button>
              </Link>
              <Button
                variant="outline"
                onClick={() => analytics.track('lawyer_referral_clicked', { riskScore: displayResult.overall_risk_score })}
                asChild
              >
                <a href="https://www.avvo.com" target="_blank" rel="noopener noreferrer">
                  <Scale className="mr-2 h-4 w-4" /> Get Lawyer
                </a>
              </Button>
            </div>
          </div>

          {displayResult.lawyer_recommended && (
            <div className="mb-8 rounded-lg border border-accent/30 bg-accent/5 p-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-accent" />
                <div>
                  <h3 className="mb-2 font-bold text-accent">Lawyer Review Recommended</h3>
                  <p className="mb-4 text-sm text-text-secondary">
                    Based on this analysis, we strongly recommend having a lawyer review this contract
                    before signing. The risks identified are significant enough that professional legal
                    advice is warranted.
                    {displayResult.lawyer_reason && ` ${displayResult.lawyer_reason}`}
                  </p>
                  <Button variant="destructive" size="sm" asChild>
                    <a href="https://www.avvo.com" target="_blank" rel="noopener noreferrer">
                      Find a Lawyer
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Section B — Score Breakdown */}
          <div className="mb-8">
            <ScoreBreakdownChart breakdown={displayResult.score_breakdown} />
          </div>

          {/* Section C — Flagged Clauses */}
          <div className="mb-8">
            <h2 className="mb-4 text-2xl font-bold">
              Flagged Clauses ({sortedClauses.length})
            </h2>
            {isLimited && (
              <p className="mb-4 rounded-md bg-warning/10 p-3 text-sm text-warning">
                Free plan shows top 3 clauses. Upgrade to Pro for full analysis with suggested rewrites.
              </p>
            )}
            <div className="space-y-4">
              {sortedClauses.map((clause) => (
                <ClauseCard key={clause.id} clause={clause} isLimited={isLimited} />
              ))}
            </div>
          </div>

          {/* Section D — Missing Protections */}
          <div className="mb-8">
            <MissingProtections protections={displayResult.missing_protections} />
          </div>

          {/* Section E — Positive Clauses */}
          <div className="mb-8">
            <PositiveClauses clauses={displayResult.positive_clauses} />
          </div>

          {/* Section F — Action Plan */}
          <div className="mb-8">
            <ActionPlan items={displayResult.action_plan} />
          </div>

          <div className="rounded-lg border border-border bg-background p-4 text-xs text-text-secondary">
            {DISCLAIMER}
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-12 sm:px-8">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-extrabold tracking-tight">Analyze Your Contract</h1>
          <p className="text-text-secondary">
            Upload a contract or paste text. Get a full risk report in seconds.
          </p>
        </div>

        {isAnalyzing ? (
          <div className="rounded-lg border border-border bg-card p-12 text-center shadow-card">
            <Loader2 className="mx-auto mb-4 h-12 w-12 animate-spin text-primary" />
            <p className="mb-4 text-lg font-medium">{loadingMessage}</p>
            <Progress value={66} className="mx-auto max-w-xs" />
          </div>
        ) : (
          <div className="space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upload">Upload File</TabsTrigger>
                <TabsTrigger value="paste">Paste Text</TabsTrigger>
              </TabsList>
              <TabsContent value="upload" className="mt-4">
                <DropZone onFileSelect={setFile} disabled={isAnalyzing} />
              </TabsContent>
              <TabsContent value="paste" className="mt-4">
                <Textarea
                  placeholder="Paste your contract text here..."
                  className="min-h-[250px] font-mono text-sm"
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                />
              </TabsContent>
            </Tabs>

            <ContractTypeSelect value={contractType} onChange={setContractType} />

            <div className="flex items-center gap-3">
              <Switch id="save" checked={saveToHistory} onCheckedChange={setSaveToHistory} />
              <Label htmlFor="save" className="text-sm text-text-secondary">
                Save this analysis to my dashboard
              </Label>
            </div>

            {error && (
              <div className="rounded-md border border-accent/30 bg-accent/5 p-4 text-sm text-accent">
                {error}
                {error.includes('free limit') && (
                  <Link href="/pricing" className="ml-2 underline">
                    Upgrade to Pro
                  </Link>
                )}
              </div>
            )}

            <Button
              className="w-full"
              size="lg"
              onClick={handleAnalyze}
              disabled={isAnalyzing || (activeTab === 'upload' ? !file : !pastedText.trim())}
            >
              Analyze Contract
            </Button>

            <p className="flex items-center justify-center gap-2 text-center text-sm text-text-secondary">
              <Lock className="h-4 w-4" />
              Your contract is never stored without your permission. Analyzed in memory only.
            </p>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

export default function AnalyzePage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading...</div>}>
      <AnalyzeContent />
    </Suspense>
  );
}
