'use client';

import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { DropZone } from '@/components/upload/DropZone';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RiskGauge } from '@/components/analysis/RiskGauge';
import { analytics } from '@/lib/analytics';
import { getRiskColor, cn } from '@/lib/utils';
import type { ComparisonResult } from '@/types/analysis';
import {
  Loader2,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from 'lucide-react';

export default function ComparePage() {
  const [contract1, setContract1] = useState('');
  const [contract2, setContract2] = useState('');
  const [file1, setFile1] = useState<File | null>(null);
  const [file2, setFile2] = useState<File | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const extractFileText = async (file: File): Promise<string> => {
    if (file.name.endsWith('.txt')) {
      return file.text();
    }
    const buffer = await file.arrayBuffer();
    const base64 = btoa(new Uint8Array(buffer).reduce((d, b) => d + String.fromCharCode(b), ''));
    const ext = file.name.split('.').pop()?.toLowerCase() as 'pdf' | 'docx' | 'txt';
    const response = await fetch('/api/extract-text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileBase64: base64, fileType: ext }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    return data.text;
  };

  const handleCompare = async () => {
    setIsComparing(true);
    setError(null);

    try {
      let text1 = contract1;
      let text2 = contract2;

      if (file1 && !text1) text1 = await extractFileText(file1);
      if (file2 && !text2) text2 = await extractFileText(file2);

      const response = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contract1Text: text1, contract2Text: text2 }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setResult(data.comparison);
      analytics.track('comparison_used', { scoreDelta: data.comparison.score_delta });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Comparison failed');
    } finally {
      setIsComparing(false);
    }
  };

  const recommendationColors = {
    ACCEPT: 'bg-safe/10 text-safe border-safe/30',
    REJECT: 'bg-accent/10 text-accent border-accent/30',
    NEGOTIATE: 'bg-warning/10 text-warning border-warning/30',
  };

  if (result) {
    return (
      <>
        <Header />
        <main className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
          <Button variant="outline" className="mb-6" onClick={() => setResult(null)}>
            ← Compare Another
          </Button>

          <div className="mb-8 rounded-lg border border-border bg-card p-8 text-center shadow-card">
            <h2 className="mb-6 text-2xl font-bold">Comparison Results</h2>
            <div className="flex items-center justify-center gap-8">
              <div>
                <RiskGauge score={result.original_score} size={140} />
                <p className="mt-2 text-sm text-text-secondary">Original</p>
              </div>
              <div className="flex flex-col items-center">
                {result.score_delta > 0 ? (
                  <TrendingUp className="h-8 w-8 text-accent" />
                ) : result.score_delta < 0 ? (
                  <TrendingDown className="h-8 w-8 text-safe" />
                ) : (
                  <Minus className="h-8 w-8 text-text-secondary" />
                )}
                <span
                  className="text-2xl font-bold"
                  style={{ color: getRiskColor(Math.abs(result.score_delta)) }}
                >
                  {result.score_delta > 0 ? '+' : ''}{result.score_delta}
                </span>
              </div>
              <div>
                <RiskGauge score={result.new_score} size={140} />
                <p className="mt-2 text-sm text-text-secondary">New Version</p>
              </div>
            </div>
            <p className="mx-auto mt-6 max-w-xl text-text-secondary">{result.summary}</p>
            <span
              className={cn(
                'mt-4 inline-block rounded-full border px-6 py-2 text-lg font-bold',
                recommendationColors[result.recommendation]
              )}
            >
              {result.recommendation}
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <ChangeSection
              title="Improved"
              icon={CheckCircle}
              color="text-safe"
              items={result.improved_clauses}
            />
            <ChangeSection
              title="Worsened"
              icon={XCircle}
              color="text-accent"
              items={result.worsened_clauses}
            />
            <ChangeSection
              title="Neutral"
              icon={Minus}
              color="text-text-secondary"
              items={result.neutral_changes}
            />
          </div>

          {result.new_red_flags.length > 0 && (
            <div className="mt-8">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-bold">
                <AlertTriangle className="h-5 w-5 text-accent" /> New Red Flags
              </h3>
              <div className="space-y-3">
                {result.new_red_flags.map((f, i) => (
                  <div key={i} className="rounded-lg border border-accent/30 bg-accent/5 p-4">
                    <span className="text-xs font-bold text-accent">{f.risk_level}</span>
                    <h4 className="font-semibold">{f.title}</h4>
                    <p className="text-sm text-text-secondary">{f.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.removed_protections.length > 0 && (
            <div className="mt-8">
              <h3 className="mb-4 text-lg font-bold">Protections Removed</h3>
              <div className="space-y-3">
                {result.removed_protections.map((p, i) => (
                  <div key={i} className="rounded-lg border border-warning/30 bg-warning/5 p-4">
                    <h4 className="font-semibold">{p.title}</h4>
                    <p className="text-sm text-text-secondary">{p.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-extrabold tracking-tight">Compare Contracts</h1>
          <p className="text-text-secondary">
            Upload two versions to see what changed and whether it got better or worse.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-6 shadow-card">
            <h2 className="mb-4 font-bold">Original Contract</h2>
            <Tabs defaultValue="upload">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upload">Upload</TabsTrigger>
                <TabsTrigger value="paste">Paste</TabsTrigger>
              </TabsList>
              <TabsContent value="upload">
                <DropZone onFileSelect={setFile1} />
              </TabsContent>
              <TabsContent value="paste">
                <Textarea
                  className="min-h-[200px] font-mono text-sm"
                  placeholder="Paste original contract..."
                  value={contract1}
                  onChange={(e) => setContract1(e.target.value)}
                />
              </TabsContent>
            </Tabs>
          </div>

          <div className="rounded-lg border border-border bg-card p-6 shadow-card">
            <h2 className="mb-4 font-bold">New Version</h2>
            <Tabs defaultValue="upload">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upload">Upload</TabsTrigger>
                <TabsTrigger value="paste">Paste</TabsTrigger>
              </TabsList>
              <TabsContent value="upload">
                <DropZone onFileSelect={setFile2} />
              </TabsContent>
              <TabsContent value="paste">
                <Textarea
                  className="min-h-[200px] font-mono text-sm"
                  placeholder="Paste new version..."
                  value={contract2}
                  onChange={(e) => setContract2(e.target.value)}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-md border border-accent/30 bg-accent/5 p-4 text-sm text-accent">
            {error}
          </div>
        )}

        <Button
          className="mt-8 w-full"
          size="lg"
          onClick={handleCompare}
          disabled={isComparing}
        >
          {isComparing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Comparing...
            </>
          ) : (
            'Compare Contracts'
          )}
        </Button>
      </main>
      <Footer />
    </>
  );
}

function ChangeSection({
  title,
  icon: Icon,
  color,
  items,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  items: Array<{ title: string; description: string }>;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 shadow-card">
      <h3 className={cn('mb-3 flex items-center gap-2 font-bold', color)}>
        <Icon className="h-5 w-5" /> {title}
      </h3>
      {items.length === 0 ? (
        <p className="text-sm text-text-secondary">None</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item, i) => (
            <li key={i} className="text-sm">
              <p className="font-medium">{item.title}</p>
              <p className="text-text-secondary">{item.description}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
