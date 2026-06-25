import { NextRequest, NextResponse } from 'next/server';
import { analyzeRequestSchema } from '@/lib/validations';
import { analyzeContract } from '@/lib/groq';
import { extractTextFromFile, sanitizeText } from '@/lib/pdf-parser';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import {
  checkUsageLimit,
  incrementUsage,
  saveContract,
  saveAnonymousAnalysis,
  notifyAnalysisComplete,
  getProfile,
} from '@/lib/usage';
import { rateLimit, getClientIp } from '@/lib/rate-limit';
import { ERROR_MESSAGES } from '@/lib/utils';
import * as Sentry from '@sentry/nextjs';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const { success } = rateLimit(ip, 10, 60000);
    if (!success) {
      return NextResponse.json({ error: 'Too many requests. Please wait a moment.' }, { status: 429 });
    }

    const body = await request.json();
    const parsed = analyzeRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    const { text, fileBase64, fileType, fileName, contractType, sessionId, saveToHistory } =
      parsed.data;

    let user = null;
    let profile = null;

    if (isSupabaseConfigured()) {
      const supabase = await createClient();
      const { data: { user: authUser } } = await supabase.auth.getUser();
      user = authUser;

      if (user) {
        const canAnalyze = await checkUsageLimit(user.id);
        if (!canAnalyze) {
          return NextResponse.json({ error: ERROR_MESSAGES.RATE_LIMIT, code: 'RATE_LIMIT' }, { status: 403 });
        }
        profile = await getProfile(user.id);
      }
    }

    let contractText = text || '';
    let isScanned = false;

    if (fileBase64 && fileType) {
      const buffer = Buffer.from(fileBase64, 'base64');
      const extracted = await extractTextFromFile(buffer, fileType);
      contractText = extracted.text;
      isScanned = extracted.isScanned;
    }

    contractText = sanitizeText(contractText);

    if (!contractText || contractText.length < 20) {
      return NextResponse.json({ error: ERROR_MESSAGES.EMPTY_FILE }, { status: 400 });
    }

    const effectiveType = contractType === 'auto' ? 'auto' : contractType;

    let userTypeOverlay = '';
    if (profile?.user_type) {
      const typeMap: Record<string, string> = {
        freelancer: 'freelance',
        founder: 'saas',
        smb: 'vendor',
        hr: 'employment',
      };
      userTypeOverlay = typeMap[profile.user_type] || '';
    }

    const analysisType = effectiveType !== 'auto' ? effectiveType : userTypeOverlay || 'auto';
    const result = await analyzeContract(contractText, analysisType, isScanned);

    if (!result.is_valid_contract) {
      return NextResponse.json(
        {
          error: ERROR_MESSAGES.NOT_A_CONTRACT,
          analysis: result,
          code: 'NOT_A_CONTRACT',
        },
        { status: 422 }
      );
    }

    let contractId: string | undefined;

    if (user && saveToHistory) {
      const saved = await saveContract(
        user.id,
        fileName || 'Pasted Contract',
        contractType,
        saveToHistory ? contractText : null,
        result as unknown as Record<string, unknown>
      );
      contractId = saved.id;
    } else if (!user && sessionId) {
      await saveAnonymousAnalysis(sessionId, result as unknown as Record<string, unknown>);
    }

    await incrementUsage(user?.id || null, sessionId || null, 'analyze', contractId);

    if (user) {
      await notifyAnalysisComplete(
        user.id,
        fileName || 'Pasted Contract',
        result,
        contractId
      );
    }

    const isFreeUser = !user || profile?.plan === 'free';
    const responseResult = isFreeUser
      ? {
          ...result,
          flagged_clauses: result.flagged_clauses.slice(0, 3),
        }
      : result;

    return NextResponse.json({
      analysis: responseResult,
      contractId,
      isLimited: isFreeUser,
    });
  } catch (error) {
    Sentry.captureException(error);
    const message = error instanceof Error ? error.message : ERROR_MESSAGES.AI_ERROR;

    if (message === 'GROQ_API_KEY is not configured') {
      return NextResponse.json(
        { error: 'AI is not configured. Add GROQ_API_KEY to your .env.local file and restart the server.' },
        { status: 503 }
      );
    }

    const knownErrors = Object.values(ERROR_MESSAGES);
    const userMessage = knownErrors.includes(message as typeof ERROR_MESSAGES[keyof typeof ERROR_MESSAGES])
      ? message
      : message.includes('Groq') || message.includes('rate limit') || message.includes('429')
        ? 'AI service is temporarily unavailable. Please try again in a moment.'
        : ERROR_MESSAGES.AI_ERROR;

    return NextResponse.json({ error: userMessage }, { status: 500 });
  }
}
