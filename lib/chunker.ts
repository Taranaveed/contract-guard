import type { AnalysisResult } from '@/types/analysis';
import { sleep } from './utils';

export function splitIntoChunks(text: string, maxWords: number = 5000): string[] {
  const sections = text.split(/(?=\n(?:SECTION|Section|ARTICLE|Article|\d+\.\s+[A-Z]))/);
  const chunks: string[] = [];
  let currentChunk = '';
  let currentWords = 0;

  for (const section of sections) {
    const sectionWords = section.trim().split(/\s+/).filter(Boolean).length;

    if (currentWords + sectionWords > maxWords && currentChunk) {
      chunks.push(currentChunk.trim());
      currentChunk = section;
      currentWords = sectionWords;
    } else {
      currentChunk += (currentChunk ? '\n' : '') + section;
      currentWords += sectionWords;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  if (chunks.length === 0) {
    const words = text.split(/\s+/);
    for (let i = 0; i < words.length; i += maxWords) {
      chunks.push(words.slice(i, i + maxWords).join(' '));
    }
  }

  return chunks;
}

type AnalyzeChunkFn = (
  chunkText: string,
  chunkIndex: number,
  totalChunks: number,
  contractType: string,
  wordCount: number,
  isScanned: boolean
) => Promise<AnalysisResult>;

export async function analyzeInChunks(
  text: string,
  contractType: string,
  isScanned: boolean,
  analyzeChunk: AnalyzeChunkFn
): Promise<AnalysisResult> {
  const chunks = splitIntoChunks(text, 5000);
  const chunkResults: AnalysisResult[] = [];
  const totalWordCount = text.trim().split(/\s+/).filter(Boolean).length;

  for (let i = 0; i < chunks.length; i++) {
    const result = await analyzeChunk(
      chunks[i],
      i + 1,
      chunks.length,
      contractType,
      totalWordCount,
      isScanned
    );
    chunkResults.push(result);
    if (i < chunks.length - 1) {
      await sleep(500);
    }
  }

  return mergeChunkResults(chunkResults, totalWordCount);
}

function dedupeByKey<T>(items: T[], keyFn: (item: T) => string): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = keyFn(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function mergeChunkResults(
  chunks: AnalysisResult[],
  wordCount: number
): AnalysisResult {
  if (chunks.length === 1) {
    return { ...chunks[0], word_count: wordCount };
  }

  const allFlagged = chunks.flatMap((c) => c.flagged_clauses);
  const allMissing = dedupeByKey(
    chunks.flatMap((c) => c.missing_protections),
    (p) => p.protection_name.toLowerCase()
  );
  const allPositive = dedupeByKey(
    chunks.flatMap((c) => c.positive_clauses),
    (p) => p.clause_title.toLowerCase()
  );
  const allActions = dedupeByKey(
    chunks.flatMap((c) => c.action_plan),
    (a) => a.action.toLowerCase()
  );
  const allBreakdownItems = chunks.flatMap((c) => c.score_breakdown?.items || []);

  const totalScore = Math.min(
    100,
    allBreakdownItems.reduce((sum, item) => sum + item.points, 0)
  );

  let riskLevel: AnalysisResult['risk_level'] = 'LOW';
  if (totalScore <= 20) riskLevel = 'LOW';
  else if (totalScore <= 45) riskLevel = 'MEDIUM';
  else if (totalScore <= 70) riskLevel = 'HIGH';
  else riskLevel = 'CRITICAL';

  const lawyerRecommended = chunks.some((c) => c.lawyer_recommended);
  const securityAlert = chunks.find((c) => c.security_alert)?.security_alert || null;

  const sortedClauses = [...allFlagged].sort((a, b) => {
    const order = { HIGH: 0, MEDIUM: 1, LOW: 2 };
    return order[a.risk_level] - order[b.risk_level];
  });

  return {
    contract_type: chunks[0].contract_type,
    overall_risk_score: totalScore,
    risk_level: riskLevel,
    executive_summary: chunks.map((c) => c.executive_summary).join(' '),
    who_does_this_favor: chunks.find((c) => c.who_does_this_favor)?.who_does_this_favor || 'Unknown',
    flagged_clauses: sortedClauses.map((c, i) => ({
      ...c,
      id: c.id || `CLAUSE_${String(i + 1).padStart(3, '0')}`,
    })),
    missing_protections: allMissing,
    positive_clauses: allPositive,
    action_plan: allActions,
    lawyer_recommended: lawyerRecommended,
    lawyer_reason: chunks.find((c) => c.lawyer_reason)?.lawyer_reason || null,
    score_breakdown: { total: totalScore, items: allBreakdownItems },
    illegal_clauses: chunks.flatMap((c) => c.illegal_clauses || []),
    vagueness_traps: chunks.flatMap((c) => c.vagueness_traps || []),
    security_alert: securityAlert,
    completeness_score: Math.min(...chunks.map((c) => c.completeness_score ?? 100)),
    word_count: wordCount,
    is_valid_contract: chunks.every((c) => c.is_valid_contract !== false),
    detected_document_type: chunks.find((c) => c.detected_document_type)?.detected_document_type || null,
  };
}
