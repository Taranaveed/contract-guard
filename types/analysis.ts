export interface FlaggedClause {
  id: string;
  clause_title: string;
  exact_quote: string;
  location: string;
  risk_level: 'HIGH' | 'MEDIUM' | 'LOW';
  risk_score_contribution: number;
  plain_english: string;
  real_world_scenario: string;
  suggested_rewrite: string;
  negotiation_tip: string;
}

export interface MissingProtection {
  protection_name: string;
  why_it_matters: string;
  suggested_addition: string;
}

export interface PositiveClause {
  clause_title: string;
  plain_english: string;
}

export interface ActionItem {
  priority: 'IMMEDIATE' | 'BEFORE_SIGNING' | 'OPTIONAL';
  action: string;
  reason: string;
}

export interface ScoreBreakdown {
  total: number;
  items: Array<{ reason: string; points: number }>;
}

export interface AnalysisResult {
  contract_type: string;
  overall_risk_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  executive_summary: string;
  who_does_this_favor: string;
  flagged_clauses: FlaggedClause[];
  missing_protections: MissingProtection[];
  positive_clauses: PositiveClause[];
  action_plan: ActionItem[];
  lawyer_recommended: boolean;
  lawyer_reason: string | null;
  score_breakdown: ScoreBreakdown;
  illegal_clauses: unknown[];
  vagueness_traps: unknown[];
  security_alert: string | null;
  completeness_score: number;
  word_count: number;
  is_valid_contract: boolean;
  detected_document_type: string | null;
  missing_standard_elements?: string[];
}

export interface ComparisonResult {
  original_score: number;
  new_score: number;
  score_delta: number;
  recommendation: 'ACCEPT' | 'REJECT' | 'NEGOTIATE';
  summary: string;
  improved_clauses: Array<{ title: string; description: string }>;
  worsened_clauses: Array<{ title: string; description: string }>;
  neutral_changes: Array<{ title: string; description: string }>;
  new_red_flags: Array<{ title: string; description: string; risk_level: string }>;
  removed_protections: Array<{ title: string; description: string }>;
}

export interface Contract {
  id: string;
  user_id: string;
  file_name: string;
  contract_type: string | null;
  raw_text: string | null;
  analysis_result: AnalysisResult;
  overall_risk_score: number;
  risk_level: string;
  flagged_clauses_count: number;
  word_count: number;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  user_type: string | null;
  plan: 'free' | 'pro' | 'team';
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  contracts_used_this_month: number;
  notification_analysis?: boolean;
  notification_weekly?: boolean;
  notification_usage?: boolean;
  api_key?: string | null;
  created_at: string;
  updated_at: string;
}

export type ContractType =
  | 'auto'
  | 'freelance'
  | 'saas'
  | 'employment'
  | 'nda'
  | 'lease'
  | 'partnership'
  | 'vendor'
  | 'other';

export const CONTRACT_TYPE_OPTIONS: { value: ContractType; label: string }[] = [
  { value: 'auto', label: 'Auto-detect (default)' },
  { value: 'freelance', label: 'Freelance / Service Agreement' },
  { value: 'saas', label: 'SaaS / Software Contract' },
  { value: 'employment', label: 'Employment Contract' },
  { value: 'nda', label: 'NDA / Confidentiality Agreement' },
  { value: 'lease', label: 'Lease / Real Estate' },
  { value: 'partnership', label: 'Partnership Agreement' },
  { value: 'vendor', label: 'Vendor Contract' },
  { value: 'other', label: 'Other' },
];
