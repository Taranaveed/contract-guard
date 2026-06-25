import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { exportPdfSchema } from '@/lib/validations';
import { getProfile } from '@/lib/usage';
import { incrementUsage } from '@/lib/usage';
import type { AnalysisResult } from '@/types/analysis';
import * as Sentry from '@sentry/nextjs';

function generatePdfHtml(
  fileName: string,
  analysis: AnalysisResult
): string {
  const riskColor =
    analysis.overall_risk_score <= 20
      ? '#2ECC71'
      : analysis.overall_risk_score <= 45
        ? '#F39C12'
        : analysis.overall_risk_score <= 70
          ? '#E67E22'
          : '#E8544A';

  const clausesHtml = analysis.flagged_clauses
    .map(
      (c) => `
    <div style="page-break-inside: avoid; margin-bottom: 24px; border: 1px solid #E5E7EB; border-radius: 12px; padding: 20px;">
      <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
        <span style="color: ${c.risk_level === 'HIGH' ? '#E8544A' : c.risk_level === 'MEDIUM' ? '#F39C12' : '#6B7280'}; font-weight: bold;">${c.risk_level} RISK</span>
        <span style="font-weight: bold;">${c.clause_title}</span>
        <span>+${c.risk_score_contribution} pts</span>
      </div>
      <p style="color: #6B7280; font-size: 12px;">Location: ${c.location}</p>
      <div style="background: #F7F8FA; padding: 12px; border-radius: 8px; font-family: monospace; font-size: 12px; margin: 12px 0;">
        ${c.exact_quote}
      </div>
      <p><strong>What this means:</strong> ${c.plain_english}</p>
      <p><strong>Real world scenario:</strong> ${c.real_world_scenario}</p>
      <p><strong>Suggested rewrite:</strong> ${c.suggested_rewrite}</p>
      <p><strong>Negotiation tip:</strong> ${c.negotiation_tip}</p>
    </div>
  `
    )
    .join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Inter, sans-serif; color: #0F1923; margin: 40px; line-height: 1.6; }
    h1 { font-size: 28px; font-weight: 800; }
    h2 { font-size: 20px; margin-top: 32px; border-bottom: 2px solid #E5E7EB; padding-bottom: 8px; }
    .disclaimer { background: #FEF3C7; padding: 16px; border-radius: 8px; font-size: 12px; margin-top: 32px; }
  </style>
</head>
<body>
  <div style="text-align: center; margin-bottom: 40px;">
    <h1 style="color: #0F1923;">ContractGuard</h1>
    <p style="color: #6B7280;">Contract Risk Analysis Report</p>
  </div>

  <h2>${fileName}</h2>
  <p>Analysis Date: ${new Date().toLocaleDateString()}</p>

  <div style="text-align: center; margin: 32px 0;">
    <div style="font-size: 64px; font-weight: 800; color: ${riskColor};">${analysis.overall_risk_score}</div>
    <div style="font-size: 18px; font-weight: bold;">${analysis.risk_level} RISK</div>
  </div>

  <p>${analysis.executive_summary}</p>
  <p><strong>Favors:</strong> ${analysis.who_does_this_favor}</p>

  <h2>Action Plan</h2>
  <ul>
    ${analysis.action_plan.map((a) => `<li><strong>[${a.priority}]</strong> ${a.action} — ${a.reason}</li>`).join('')}
  </ul>

  <h2>Flagged Clauses</h2>
  ${clausesHtml}

  <h2>Missing Protections</h2>
  ${analysis.missing_protections.map((p) => `<p><strong>${p.protection_name}:</strong> ${p.why_it_matters}</p>`).join('')}

  <h2>Positive Notes</h2>
  ${analysis.positive_clauses.map((p) => `<p><strong>${p.clause_title}:</strong> ${p.plain_english}</p>`).join('')}

  <div class="disclaimer">
    <strong>Disclaimer:</strong> ContractGuard is not a law firm and does not provide legal advice.
    The analysis provided is for informational purposes only and should not be relied upon as legal advice.
    Always consult a qualified attorney before signing any contract.
  </div>
</body>
</html>`;
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await getProfile(user.id);
    if (profile?.plan === 'free') {
      return NextResponse.json(
        { error: 'PDF export requires a Pro or Team plan.', code: 'UPGRADE_REQUIRED' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = exportPdfSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
    }

    let analysis: AnalysisResult;
    let fileName = parsed.data.fileName || 'Contract Report';

    if (parsed.data.contractId) {
      const { data } = await supabase
        .from('contracts')
        .select('*')
        .eq('id', parsed.data.contractId)
        .eq('user_id', user.id)
        .single();

      if (!data) {
        return NextResponse.json({ error: 'Contract not found' }, { status: 404 });
      }

      analysis = data.analysis_result as AnalysisResult;
      fileName = data.file_name;
    } else if (parsed.data.analysisResult) {
      analysis = parsed.data.analysisResult as AnalysisResult;
    } else {
      return NextResponse.json({ error: 'No analysis data provided' }, { status: 400 });
    }

    const html = generatePdfHtml(fileName, analysis);

    await incrementUsage(user.id, null, 'export', parsed.data.contractId);

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': `attachment; filename="${fileName.replace(/\.[^/.]+$/, '')}-report.html"`,
      },
    });
  } catch (error) {
    Sentry.captureException(error);
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
  }
}
