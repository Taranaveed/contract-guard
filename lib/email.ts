import { Resend } from 'resend';

const fromEmail = process.env.RESEND_FROM_EMAIL || 'hello@contractguard.com';
const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

function getResend(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendWelcomeEmail(to: string, name?: string) {
  const resend = getResend();
  if (!resend) return;

  await resend.emails.send({
    from: fromEmail,
    to,
    subject: 'Welcome to ContractGuard — Your Contract Safety Net',
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #0F1923;">Welcome${name ? `, ${name}` : ''}!</h1>
        <p>ContractGuard reads your contracts in seconds, flags risky clauses in plain English, and tells you exactly what to negotiate.</p>
        <h3>3 Tips for Reading Contracts:</h3>
        <ol>
          <li><strong>Never skip the fine print</strong> — that's where the traps hide.</li>
          <li><strong>Look for auto-renewal clauses</strong> — they can lock you in silently.</li>
          <li><strong>Check who owns the IP</strong> — you might be giving away your work for free.</li>
        </ol>
        <a href="${appUrl}/analyze" style="display: inline-block; background: #E8544A; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; margin-top: 16px;">
          Analyze Your First Contract
        </a>
      </div>
    `,
  });
}

export async function sendAnalysisCompleteEmail(
  to: string,
  contractName: string,
  riskScore: number,
  riskLevel: string,
  topClauses: string[],
  contractId?: string
) {
  const resend = getResend();
  if (!resend) return;

  const reportUrl = contractId
    ? `${appUrl}/analyze?contractId=${contractId}`
    : `${appUrl}/dashboard`;

  await resend.emails.send({
    from: fromEmail,
    to,
    subject: `Analysis Complete: ${contractName} — Risk Score ${riskScore}`,
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #0F1923;">Analysis Complete</h1>
        <p><strong>${contractName}</strong></p>
        <p style="font-size: 32px; font-weight: bold; color: ${riskScore > 70 ? '#E8544A' : riskScore > 45 ? '#F39C12' : '#2ECC71'};">
          Risk Score: ${riskScore} (${riskLevel})
        </p>
        <h3>Top Flagged Clauses:</h3>
        <ul>
          ${topClauses.map((c) => `<li>${c}</li>`).join('')}
        </ul>
        <a href="${reportUrl}" style="display: inline-block; background: #0F1923; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none;">
          View Full Report
        </a>
      </div>
    `,
  });
}

export async function sendUsageWarningEmail(to: string, remaining: number) {
  const resend = getResend();
  if (!resend) return;

  await resend.emails.send({
    from: fromEmail,
    to,
    subject: `You have ${remaining} free analysis remaining`,
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #0F1923;">Running Low on Free Analyses</h1>
        <p>You have <strong>${remaining} free analysis</strong> remaining this month.</p>
        <p>Upgrade to Pro for unlimited contract analysis, full clause breakdowns, and PDF export.</p>
        <a href="${appUrl}/pricing" style="display: inline-block; background: #E8544A; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none;">
          Upgrade to Pro — $29/month
        </a>
      </div>
    `,
  });
}

export async function sendWeeklySummaryEmail(
  to: string,
  stats: {
    contractsAnalyzed: number;
    averageRiskScore: number;
    mostCommonRisk: string;
  }
) {
  const resend = getResend();
  if (!resend) return;

  await resend.emails.send({
    from: fromEmail,
    to,
    subject: 'Your Weekly ContractGuard Summary',
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #0F1923;">Weekly Summary</h1>
        <p>Here's your contract analysis activity this week:</p>
        <ul>
          <li><strong>Contracts analyzed:</strong> ${stats.contractsAnalyzed}</li>
          <li><strong>Average risk score:</strong> ${stats.averageRiskScore}</li>
          <li><strong>Most common risk:</strong> ${stats.mostCommonRisk}</li>
        </ul>
        <a href="${appUrl}/dashboard" style="display: inline-block; background: #0F1923; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none;">
          View Dashboard
        </a>
      </div>
    `,
  });
}

export async function sendPaymentFailedEmail(to: string) {
  const resend = getResend();
  if (!resend) return;

  await resend.emails.send({
    from: fromEmail,
    to,
    subject: 'Payment Failed — Action Required',
    html: `
      <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #E8544A;">Payment Failed</h1>
        <p>We couldn't process your latest payment. Please update your payment method to keep your Pro subscription active.</p>
        <a href="${appUrl}/settings" style="display: inline-block; background: #0F1923; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none;">
          Update Payment Method
        </a>
      </div>
    `,
  });
}
