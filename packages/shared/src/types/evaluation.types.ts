import type { Criterion } from '../constants/scoring.constants.js';

export type ScoringModel = 'ai_dom' | 'heuristic';

export interface SubSignalScore {
  key: string;
  label: string;
  score: number; // 0-10
  weight: number;
  explanation: string;
  evidence?: Record<string, unknown>;
}

export interface CriterionScore {
  criterion: Criterion;
  label: string;
  score: number; // 0-10, weighted average of sub-signals
  subSignals: SubSignalScore[];
  keySignal: string; // the "Key Signal" insight from the rubric
}

export interface EvaluationResult {
  id: string;
  url: string;
  domain: string;
  scoringModel: ScoringModel;
  finalScore: number; // average of all 10 criterion scores
  rating: string; // "World-Class", "Excellent", etc.
  criteria: Record<Criterion, CriterionScore>;
  topStrengths: string[]; // top 3
  topImprovements: string[]; // top 3
  verdict: string; // one-line summary
  metadata: EvaluationMetadata;
}

export interface EvaluationMetadata {
  processingTimeMs: number;
  aiProvider: string | null;
  aiModel: string | null;
  viewportWidth: number;
  viewportHeight: number;
  timestamp: string;
}

export interface AnchorScores {
  [criterion: string]: Record<string, number>;
}
