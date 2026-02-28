export const DESIGN_SUB_SCORES = [
  'typography',
  'colorHarmony',
  'spacing',
  'visualHierarchy',
  'layoutConsistency',
] as const;

export const CONVERSION_SUB_SCORES = [
  'ctaPresence',
  'formDesign',
  'trustSignals',
  'valuePropClarity',
  'frictionMinimization',
] as const;

export const ENGAGEMENT_SUB_SCORES = [
  'contentDensity',
  'interactivity',
  'mediaRichness',
  'scrollDepthSignals',
  'loadPerformance',
] as const;

export type DesignSubScore = (typeof DESIGN_SUB_SCORES)[number];
export type ConversionSubScore = (typeof CONVERSION_SUB_SCORES)[number];
export type EngagementSubScore = (typeof ENGAGEMENT_SUB_SCORES)[number];

/** Weights for each sub-score within a dimension (must sum to 1.0) */
export const DESIGN_WEIGHTS: Record<DesignSubScore, number> = {
  typography: 0.2,
  colorHarmony: 0.25,
  spacing: 0.15,
  visualHierarchy: 0.25,
  layoutConsistency: 0.15,
};

export const CONVERSION_WEIGHTS: Record<ConversionSubScore, number> = {
  ctaPresence: 0.25,
  formDesign: 0.15,
  trustSignals: 0.2,
  valuePropClarity: 0.25,
  frictionMinimization: 0.15,
};

export const ENGAGEMENT_WEIGHTS: Record<EngagementSubScore, number> = {
  contentDensity: 0.2,
  interactivity: 0.2,
  mediaRichness: 0.2,
  scrollDepthSignals: 0.15,
  loadPerformance: 0.25,
};

/** AI anchor score max deviation */
export const AI_ANCHOR_MAX_DEVIATION = 2;

export const SCORE_MIN = 1;
export const SCORE_MAX = 10;
