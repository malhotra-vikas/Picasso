import type { ScoringModel } from './evaluation.types.js';
import type { PageMetrics } from './metrics.types.js';

export interface EvaluateRequest {
  url: string;
  scoringModel: ScoringModel;
  screenshotBase64: string;
  metrics: PageMetrics;
  viewport: { width: number; height: number };
}

export interface EvaluateResponse {
  id: string;
  url: string;
  scoringModel: ScoringModel;
  finalScore: number;
  rating: string;
  criteria: Record<string, {
    label: string;
    score: number;
    subSignals: { key: string; label: string; score: number; weight: number; explanation: string }[];
    keySignal: string;
  }>;
  topStrengths: string[];
  topImprovements: string[];
  verdict: string;
  metadata: {
    processingTimeMs: number;
    aiProvider: string | null;
    aiModel: string | null;
    timestamp: string;
  };
}

export interface UsageResponse {
  tier: string;
  evaluationsUsed: number;
  evaluationsLimit: number;
  periodStart: string;
  periodEnd: string;
}

export interface ApiError {
  error: string;
  code: string;
  statusCode: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
