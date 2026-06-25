import Groq from 'groq-sdk';
import {
  MASTER_SYSTEM_PROMPT,
  buildAnalysisPrompt,
  buildComparisonPrompt,
  getEdgeCaseAdditions,
  getTypeOverlay,
} from './prompts';
import { analyzeInChunks } from './chunker';
import type { AnalysisResult, ComparisonResult } from '@/types/analysis';
import { countWords } from './utils';

const DEFAULT_MODEL = 'llama-3.3-70b-versatile';

function getModel(): string {
  return process.env.GROQ_MODEL || DEFAULT_MODEL;
}

function getGroqClient(): Groq {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is not configured');
  }
  return new Groq({ apiKey: process.env.GROQ_API_KEY });
}

async function chat(
  userContent: string,
  options?: { maxTokens?: number; jsonMode?: boolean }
): Promise<string> {
  try {
    const response = await getGroqClient().chat.completions.create({
      model: getModel(),
      max_tokens: options?.maxTokens ?? 8192,
      messages: [
        { role: 'system', content: MASTER_SYSTEM_PROMPT },
        { role: 'user', content: userContent },
      ],
      ...(options?.jsonMode !== false
        ? { response_format: { type: 'json_object' as const } }
        : {}),
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Empty response from Groq');
    }
    return content;
  } catch (error) {
    const groqError = error as { status?: number; message?: string; error?: { message?: string } };
    const msg = groqError?.error?.message || groqError?.message || 'Groq API request failed';
    throw new Error(msg);
  }
}

function parseJsonResponse<T>(text: string): T {
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new Error('AI returned invalid JSON. Please try again.');
  }
}

function validateAnalysisResult(result: AnalysisResult): AnalysisResult {
  const score = Math.min(100, Math.max(0, result.overall_risk_score || 0));
  let riskLevel = result.risk_level;
  if (!riskLevel) {
    if (score <= 20) riskLevel = 'LOW';
    else if (score <= 45) riskLevel = 'MEDIUM';
    else if (score <= 70) riskLevel = 'HIGH';
    else riskLevel = 'CRITICAL';
  }

  return {
    ...result,
    overall_risk_score: score,
    risk_level: riskLevel,
    flagged_clauses: result.flagged_clauses || [],
    missing_protections: result.missing_protections || [],
    positive_clauses: result.positive_clauses || [],
    action_plan: result.action_plan || [],
    score_breakdown: result.score_breakdown || { total: score, items: [] },
    illegal_clauses: result.illegal_clauses || [],
    vagueness_traps: result.vagueness_traps || [],
    lawyer_reason: result.lawyer_reason || null,
    security_alert: result.security_alert || null,
    completeness_score: result.completeness_score ?? 100,
    is_valid_contract: result.is_valid_contract ?? true,
    detected_document_type: result.detected_document_type || null,
  };
}

async function analyzeChunk(
  chunkText: string,
  chunkIndex: number,
  totalChunks: number,
  contractType: string,
  wordCount: number,
  isScanned: boolean
): Promise<AnalysisResult> {
  const typeOverlay = getTypeOverlay(contractType);
  const edgeCases = getEdgeCaseAdditions(wordCount, isScanned);
  const userPrompt =
    buildAnalysisPrompt(chunkText, contractType) +
    typeOverlay +
    edgeCases +
    (totalChunks > 1
      ? `\n\nNOTE: This is chunk ${chunkIndex} of ${totalChunks}. Analyze this section thoroughly.`
      : '');

  const text = await chat(userPrompt);
  const parsed = parseJsonResponse<AnalysisResult>(text);
  return validateAnalysisResult(parsed);
}

export async function analyzeContract(
  contractText: string,
  contractType: string = 'auto',
  isScanned: boolean = false
): Promise<AnalysisResult> {
  const wordCount = countWords(contractText);

  if (wordCount > 6000) {
    return analyzeInChunks(contractText, contractType, isScanned, analyzeChunk);
  }

  const result = await analyzeChunk(
    contractText,
    1,
    1,
    contractType,
    wordCount,
    isScanned
  );
  result.word_count = wordCount;
  return result;
}

export async function compareContracts(
  text1: string,
  text2: string
): Promise<ComparisonResult> {
  const text = await chat(buildComparisonPrompt(text1, text2), { maxTokens: 4096 });
  return parseJsonResponse<ComparisonResult>(text);
}

export async function generateExecutiveSummary(
  mergedResult: AnalysisResult
): Promise<string> {
  const response = await getGroqClient().chat.completions.create({
    model: getModel(),
    max_tokens: 512,
    messages: [
      {
        role: 'user',
        content: `Write a 2-3 sentence executive summary for this contract analysis. Plain English only. Return just the summary text, no JSON.

Risk Score: ${mergedResult.overall_risk_score}
Risk Level: ${mergedResult.risk_level}
Flagged Clauses: ${mergedResult.flagged_clauses.length}
Key Issues: ${mergedResult.flagged_clauses
          .slice(0, 3)
          .map((c) => c.clause_title)
          .join(', ')}`,
      },
    ],
  });

  return response.choices[0]?.message?.content?.trim() || mergedResult.executive_summary;
}
