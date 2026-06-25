import type { AnalysisResult } from '@/types/analysis';

export const SAMPLE_ANALYSIS: AnalysisResult = {
  contract_type: 'Freelance Service Agreement',
  overall_risk_score: 62,
  risk_level: 'HIGH',
  executive_summary:
    'This freelance contract heavily favors the client with several dangerous clauses. The auto-renewal provision, IP transfer on creation (not payment), and unlimited liability exposure are serious red flags that need negotiation before signing.',
  who_does_this_favor: 'The Client',
  flagged_clauses: [
    {
      id: 'CLAUSE_001',
      clause_title: 'Auto-Renewal Trap',
      exact_quote:
        'This agreement shall automatically renew for successive one-year periods unless either party provides written notice of non-renewal at least fifteen (15) days prior to the end of the then-current term.',
      location: 'Section 4.2',
      risk_level: 'HIGH',
      risk_score_contribution: 20,
      plain_english:
        'This contract renews itself every year unless you cancel at least 15 days before it ends. That is an extremely short notice window — easy to miss — and you could be locked in for another full year.',
      real_world_scenario:
        'You finish a 6-month project and forget about the contract. On day 350, you get busy and miss the 15-day cancellation window. You are now locked in for another year at the same rate, even if you have no more work from this client.',
      suggested_rewrite:
        'This agreement shall renew for successive one-year periods only upon mutual written agreement of both parties. Either party may terminate this agreement with thirty (30) days written notice at any time.',
      negotiation_tip:
        'Ask for mutual renewal instead of auto-renewal, and push the notice period to at least 30 days.',
    },
    {
      id: 'CLAUSE_002',
      clause_title: 'IP Ownership Grab',
      exact_quote:
        'All work product, deliverables, inventions, and intellectual property created by Contractor during the term of this Agreement shall be the sole and exclusive property of Client upon creation.',
      location: 'Section 7.1',
      risk_level: 'HIGH',
      risk_score_contribution: 20,
      plain_english:
        'The client owns everything you create the moment you create it — not when they pay you. If they cancel the project or dispute payment, they still keep all your work.',
      real_world_scenario:
        'You deliver a logo design and the client rejects it, refusing to pay. Under this clause, they still own the design you created and can use it however they want — without paying you.',
      suggested_rewrite:
        'All intellectual property rights in work product shall transfer to Client upon receipt of full payment for the applicable deliverable. Until payment is received, Contractor retains all IP rights.',
      negotiation_tip:
        'IP should transfer on payment, not on creation. This is standard in freelance contracts.',
    },
    {
      id: 'CLAUSE_003',
      clause_title: 'Unlimited Liability',
      exact_quote:
        'Contractor shall indemnify, defend, and hold harmless Client from any and all claims, damages, losses, and expenses arising from Contractor\'s performance under this Agreement, without limitation.',
      location: 'Section 9.3',
      risk_level: 'HIGH',
      risk_score_contribution: 25,
      plain_english:
        'You are responsible for any and all damages related to your work, with no cap on how much you could owe. A single lawsuit could bankrupt you.',
      real_world_scenario:
        'Your website design has a minor accessibility issue. The client gets sued for $500,000. Under this clause, you could be on the hook for the entire amount — far more than you were ever paid.',
      suggested_rewrite:
        'Contractor\'s total liability under this Agreement shall not exceed the total fees paid to Contractor in the twelve (12) months preceding the claim. Neither party shall be liable for indirect, consequential, or punitive damages.',
      negotiation_tip:
        'Always cap liability at the contract value or 12 months of fees. This is non-negotiable for most freelancers.',
    },
  ],
  missing_protections: [
    {
      protection_name: 'Kill Fee / Cancellation Payment',
      why_it_matters:
        'Without a kill fee, the client can cancel mid-project and you get nothing for work already completed.',
      suggested_addition:
        'If Client cancels this Agreement for any reason other than Contractor\'s material breach, Client shall pay Contractor for all work completed to date plus a cancellation fee equal to 25% of the remaining contract value.',
    },
    {
      protection_name: 'Late Payment Penalties',
      why_it_matters:
        'No consequences for late payment means clients can delay paying indefinitely.',
      suggested_addition:
        'Invoices not paid within thirty (30) days of receipt shall accrue interest at 1.5% per month. Contractor may suspend work after forty-five (45) days of non-payment.',
    },
  ],
  positive_clauses: [
    {
      clause_title: 'Independent Contractor Status',
      plain_english:
        'Correctly identifies you as an independent contractor, not an employee — protecting you from employment tax obligations.',
    },
    {
      clause_title: 'Expense Reimbursement',
      plain_english:
        'Client agrees to reimburse pre-approved project expenses, so you are not eating costs out of pocket.',
    },
  ],
  action_plan: [
    {
      priority: 'IMMEDIATE',
      action: 'Negotiate the IP transfer clause to trigger on payment, not creation',
      reason: 'Without this change, you could lose ownership of work you were never paid for.',
    },
    {
      priority: 'IMMEDIATE',
      action: 'Add a liability cap equal to 12 months of fees',
      reason: 'Unlimited liability exposure could bankrupt you over a minor issue.',
    },
    {
      priority: 'BEFORE_SIGNING',
      action: 'Change auto-renewal to mutual renewal with 30-day notice',
      reason: '15-day notice is too easy to miss and locks you in silently.',
    },
    {
      priority: 'OPTIONAL',
      action: 'Add a kill fee for mid-project cancellation',
      reason: 'Protects your income if the client changes direction.',
    },
  ],
  lawyer_recommended: true,
  lawyer_reason:
    'Multiple HIGH risk clauses with unlimited liability and IP transfer on creation warrant professional legal review.',
  score_breakdown: {
    total: 62,
    items: [
      { reason: 'Auto-renewal with 15-day notice', points: 20 },
      { reason: 'IP transfers on creation', points: 20 },
      { reason: 'Unlimited liability / indemnification', points: 25 },
    ],
  },
  illegal_clauses: [],
  vagueness_traps: [],
  security_alert: null,
  completeness_score: 75,
  word_count: 2400,
  is_valid_contract: true,
  detected_document_type: null,
};
