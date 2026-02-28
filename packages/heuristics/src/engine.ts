import type {
  PageMetrics,
  SubScore,
  DimensionScore,
  EvaluationResult,
  AnchorScores,
} from '@picasso/shared';
import {
  DESIGN_WEIGHTS,
  CONVERSION_WEIGHTS,
  ENGAGEMENT_WEIGHTS,
  weightedAverage,
  average,
} from '@picasso/shared';

// Design sub-scores
import { scoreTypography } from './design/typography.js';
import { scoreColorHarmony } from './design/color-harmony.js';
import { scoreSpacing } from './design/spacing.js';
import { scoreVisualHierarchy } from './design/visual-hierarchy.js';
import { scoreLayoutConsistency } from './design/layout.js';

// Conversion sub-scores
import { scoreCTAPresence } from './conversion/cta-detection.js';
import { scoreFormDesign } from './conversion/form-analysis.js';
import { scoreTrustSignals } from './conversion/trust-signals.js';
import { scoreValuePropClarity } from './conversion/value-proposition.js';
import { scoreFrictionMinimization } from './conversion/friction.js';

// Engagement sub-scores
import { scoreContentDensity } from './engagement/content-quality.js';
import { scoreInteractivity } from './engagement/interactivity.js';
import { scoreMediaRichness } from './engagement/media-richness.js';
import { scoreScrollDepthSignals } from './engagement/scroll-depth.js';
import { scoreLoadPerformance } from './engagement/performance.js';

export class HeuristicEngine {
  evaluate(metrics: PageMetrics): EvaluationResult {
    const startTime = Date.now();
    const domain = extractDomain(metrics.url);

    const design = this.scoreDesign(metrics);
    const conversion = this.scoreConversion(metrics);
    const engagement = this.scoreEngagement(metrics);

    const overall = average([design.score, conversion.score, engagement.score]);

    const allSubScores = [
      ...design.subScores,
      ...conversion.subScores,
      ...engagement.subScores,
    ];

    const strengths = allSubScores
      .filter((s) => s.score >= 8)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((s) => s.explanation);

    const improvements = allSubScores
      .filter((s) => s.score <= 5)
      .sort((a, b) => a.score - b.score)
      .slice(0, 5)
      .map((s) => s.explanation);

    return {
      id: '', // set by the API layer
      url: metrics.url,
      domain,
      scoringModel: 'heuristic',
      overall,
      dimensions: { design, conversion, engagement },
      strengths,
      improvements,
      metadata: {
        processingTimeMs: Date.now() - startTime,
        aiProvider: null,
        aiModel: null,
        viewportWidth: metrics.viewport.width,
        viewportHeight: metrics.viewport.height,
        timestamp: new Date().toISOString(),
      },
    };
  }

  /** Get anchor scores for AI engine to use */
  getAnchorScores(metrics: PageMetrics): AnchorScores {
    const design = this.scoreDesign(metrics);
    const conversion = this.scoreConversion(metrics);
    const engagement = this.scoreEngagement(metrics);

    const toRecord = (subs: SubScore[]) =>
      Object.fromEntries(subs.map((s) => [s.name, s.score]));

    return {
      design: toRecord(design.subScores),
      conversion: toRecord(conversion.subScores),
      engagement: toRecord(engagement.subScores),
    };
  }

  private scoreDesign(metrics: PageMetrics): DimensionScore {
    const subScores = [
      scoreTypography(metrics.design.typography),
      scoreColorHarmony(metrics.design.colors),
      scoreSpacing(metrics.design.spacing),
      scoreVisualHierarchy(metrics.design),
      scoreLayoutConsistency(metrics.design.layout),
    ];

    const score = weightedAverage(
      subScores.map((s, i) => ({
        value: s.score,
        weight: Object.values(DESIGN_WEIGHTS)[i],
      }))
    );

    return {
      dimension: 'design',
      score,
      subScores,
      explanation: `Design score: ${score}/10. ${subScores.filter((s) => s.score >= 8).length} strong areas, ${subScores.filter((s) => s.score <= 4).length} areas needing improvement.`,
    };
  }

  private scoreConversion(metrics: PageMetrics): DimensionScore {
    const subScores = [
      scoreCTAPresence(metrics.conversion),
      scoreFormDesign(metrics.conversion),
      scoreTrustSignals(metrics.conversion),
      scoreValuePropClarity(metrics.conversion),
      scoreFrictionMinimization(metrics),
    ];

    const score = weightedAverage(
      subScores.map((s, i) => ({
        value: s.score,
        weight: Object.values(CONVERSION_WEIGHTS)[i],
      }))
    );

    return {
      dimension: 'conversion',
      score,
      subScores,
      explanation: `Conversion score: ${score}/10. ${subScores.filter((s) => s.score >= 8).length} strong areas, ${subScores.filter((s) => s.score <= 4).length} areas needing improvement.`,
    };
  }

  private scoreEngagement(metrics: PageMetrics): DimensionScore {
    const subScores = [
      scoreContentDensity(metrics.engagement),
      scoreInteractivity(metrics.engagement),
      scoreMediaRichness(metrics.engagement),
      scoreScrollDepthSignals(metrics.engagement),
      scoreLoadPerformance(metrics.engagement),
    ];

    const score = weightedAverage(
      subScores.map((s, i) => ({
        value: s.score,
        weight: Object.values(ENGAGEMENT_WEIGHTS)[i],
      }))
    );

    return {
      dimension: 'engagement',
      score,
      subScores,
      explanation: `Engagement score: ${score}/10. ${subScores.filter((s) => s.score >= 8).length} strong areas, ${subScores.filter((s) => s.score <= 4).length} areas needing improvement.`,
    };
  }
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
