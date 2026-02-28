export type ScoringModel = 'ai_dom' | 'heuristic';
export type Dimension = 'design' | 'conversion' | 'engagement';

export interface SubScore {
  name: string;
  score: number; // 1-10
  explanation: string;
  evidence?: Record<string, unknown>;
}

export interface DimensionScore {
  dimension: Dimension;
  score: number; // 1-10, computed from sub-scores
  subScores: SubScore[];
  explanation: string;
}

export interface EvaluationResult {
  id: string;
  url: string;
  domain: string;
  scoringModel: ScoringModel;
  overall: number; // average of 3 dimension scores
  dimensions: {
    design: DimensionScore;
    conversion: DimensionScore;
    engagement: DimensionScore;
  };
  strengths: string[];
  improvements: string[];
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
  design: Record<string, number>;
  conversion: Record<string, number>;
  engagement: Record<string, number>;
}
