import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getRiskColor(score: number): string {
  if (score <= 20) return '#2ECC71';
  if (score <= 45) return '#F39C12';
  if (score <= 70) return '#E67E22';
  return '#E8544A';
}

export function getRiskLevelLabel(level: string): string {
  return level;
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function generateSessionId(): string {
  if (typeof window !== 'undefined') {
    let sessionId = localStorage.getItem('cg_session_id');
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      localStorage.setItem('cg_session_id', sessionId);
    }
    return sessionId;
  }
  return crypto.randomUUID();
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const DISCLAIMER =
  'ContractGuard is not a law firm and does not provide legal advice. The analysis provided is for informational purposes only and should not be relied upon as legal advice. Always consult a qualified attorney before signing any contract, especially for high-value or complex agreements. ContractGuard\'s AI analysis may miss nuances specific to your jurisdiction or situation.';

export const ERROR_MESSAGES = {
  NOT_A_CONTRACT:
    "This doesn't look like a contract. Please upload a contract, agreement, or legal document.",
  FILE_TOO_LARGE: 'File is too large. Please upload a file under 25MB.',
  UNSUPPORTED_FORMAT: 'We support PDF, DOCX, and TXT files only.',
  SCANNED_PDF_FAILED:
    'This PDF appears to be a scanned image. OCR processing failed. Please try a text-based PDF.',
  RATE_LIMIT:
    "You've reached your free limit of 3 contracts this month. Upgrade to Pro for unlimited analysis.",
  PARSE_FAILED:
    'We had trouble reading this contract. Please try pasting the text directly.',
  AI_ERROR: 'Analysis failed. Please try again in a moment.',
  EMPTY_FILE: 'The file appears to be empty. Please check your file and try again.',
  ENCRYPTED_PDF:
    'This PDF is password-protected. Please remove the password and try again.',
  UNAUTHORIZED: 'You must be logged in to perform this action.',
  NOT_FOUND: 'Contract not found.',
} as const;

export const PLANS = {
  free: { contractsPerMonth: 3, price: 0, name: 'Free' },
  pro: {
    contractsPerMonth: Infinity,
    price: 2900,
    name: 'Pro',
    stripePriceId: process.env.STRIPE_PRO_PRICE_ID || 'price_xxx',
  },
  team: {
    contractsPerMonth: Infinity,
    price: 9900,
    name: 'Team',
    stripePriceId: process.env.STRIPE_TEAM_PRICE_ID || 'price_xxx',
  },
} as const;
