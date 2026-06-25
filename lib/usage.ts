import type { Profile } from '@/types/analysis';
import { createServiceClient } from './supabase/server';
import { isSupabaseServiceConfigured } from './supabase/config';
import { PLANS } from './utils';
import {
  sendAnalysisCompleteEmail,
  sendUsageWarningEmail,
} from './email';

export async function getProfile(userId: string): Promise<Profile | null> {
  if (!isSupabaseServiceConfigured()) return null;

  const supabase = await createServiceClient();
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  return data as Profile | null;
}

export async function checkUsageLimit(userId: string): Promise<boolean> {
  if (!isSupabaseServiceConfigured()) return true;

  const profile = await getProfile(userId);
  if (!profile) return true;
  if (profile.plan !== 'free') return true;
  return profile.contracts_used_this_month < PLANS.free.contractsPerMonth;
}

export async function incrementUsage(
  userId: string | null,
  sessionId: string | null,
  action: string,
  contractId?: string
) {
  if (!isSupabaseServiceConfigured()) return;

  const supabase = await createServiceClient();

  await supabase.from('usage_logs').insert({
    user_id: userId,
    session_id: sessionId,
    action,
    contract_id: contractId,
  });

  if (userId) {
    const profile = await getProfile(userId);
    if (profile && profile.plan === 'free') {
      const newCount = (profile.contracts_used_this_month || 0) + 1;
      await supabase
        .from('profiles')
        .update({ contracts_used_this_month: newCount })
        .eq('id', userId);

      if (newCount === 2) {
        await sendUsageWarningEmail(profile.email, 1);
      }
    }
  }
}

export async function saveContract(
  userId: string,
  fileName: string,
  contractType: string,
  rawText: string | null,
  analysisResult: Record<string, unknown>
) {
  if (!isSupabaseServiceConfigured()) {
    throw new Error('Database not configured. Sign in and configure Supabase to save contracts.');
  }

  const supabase = await createServiceClient();
  const result = analysisResult as {
    overall_risk_score: number;
    risk_level: string;
    flagged_clauses: unknown[];
    word_count: number;
  };

  const { data, error } = await supabase
    .from('contracts')
    .insert({
      user_id: userId,
      file_name: fileName,
      contract_type: contractType,
      raw_text: rawText,
      analysis_result: analysisResult,
      overall_risk_score: result.overall_risk_score,
      risk_level: result.risk_level,
      flagged_clauses_count: result.flagged_clauses?.length || 0,
      word_count: result.word_count,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function saveAnonymousAnalysis(
  sessionId: string,
  analysisResult: Record<string, unknown>
) {
  if (!isSupabaseServiceConfigured()) return;

  const supabase = await createServiceClient();
  const result = analysisResult as {
    overall_risk_score: number;
    risk_level: string;
  };

  await supabase.from('anonymous_analyses').insert({
    session_id: sessionId,
    analysis_result: analysisResult,
    overall_risk_score: result.overall_risk_score,
    risk_level: result.risk_level,
  });
}

export async function notifyAnalysisComplete(
  userId: string,
  fileName: string,
  analysisResult: {
    overall_risk_score: number;
    risk_level: string;
    flagged_clauses: Array<{ clause_title: string }>;
  },
  contractId?: string
) {
  if (!isSupabaseServiceConfigured()) return;

  const profile = await getProfile(userId);
  if (!profile || profile.plan === 'free') return;
  if (profile.notification_analysis === false) return;

  const topClauses = analysisResult.flagged_clauses
    .slice(0, 3)
    .map((c) => c.clause_title);

  await sendAnalysisCompleteEmail(
    profile.email,
    fileName,
    analysisResult.overall_risk_score,
    analysisResult.risk_level,
    topClauses,
    contractId
  );
}

export async function deleteAllUserContracts(userId: string) {
  if (!isSupabaseServiceConfigured()) return;

  const supabase = await createServiceClient();
  await supabase.from('contracts').delete().eq('user_id', userId);
}

export async function resetMonthlyUsage() {
  if (!isSupabaseServiceConfigured()) return;

  const supabase = await createServiceClient();
  await supabase
    .from('profiles')
    .update({ contracts_used_this_month: 0 })
    .eq('plan', 'free');
}
