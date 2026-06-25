import { z } from 'zod';

export const analyzeRequestSchema = z.object({
  text: z.string().optional(),
  fileBase64: z.string().optional(),
  fileType: z.enum(['pdf', 'docx', 'txt']).optional(),
  fileName: z.string().optional(),
  contractType: z.string().default('auto'),
  sessionId: z.string().optional(),
  saveToHistory: z.boolean().default(false),
});

export const compareRequestSchema = z.object({
  contract1Text: z.string().min(50, 'Contract text too short'),
  contract2Text: z.string().min(50, 'Contract text too short'),
  contract1Name: z.string().optional(),
  contract2Name: z.string().optional(),
});

export const exportPdfSchema = z.object({
  contractId: z.string().uuid().optional(),
  analysisResult: z.any().optional(),
  fileName: z.string().optional(),
});

export const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  fullName: z.string().optional(),
  userType: z.enum(['freelancer', 'founder', 'smb', 'hr', 'other']).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const contractsQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
  riskLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  contractType: z.string().optional(),
  search: z.string().optional(),
  sortBy: z.enum(['date', 'risk_score']).default('date'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const checkoutSchema = z.object({
  plan: z.enum(['pro', 'team']),
});
