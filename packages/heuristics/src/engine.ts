import type {
  PageMetrics,
  CriterionScore,
  EvaluationResult,
  AnchorScores,
  Criterion,
} from '@picasso/shared';
import { average, getScoreRating, CRITERIA, CRITERION_LABELS } from '@picasso/shared';

import { scoreVisualHierarchy } from './criteria/visual-hierarchy.js';
import { scoreTypography } from './criteria/typography.js';
import { scoreColorSystem } from './criteria/color-system.js';
import { scoreSpacingLayout } from './criteria/spacing-layout.js';
import { scoreConsistency } from './criteria/consistency.js';
import { scoreMotionInteraction } from './criteria/motion-interaction.js';
import { scoreImageryArtDirection } from './criteria/imagery-art-direction.js';
import { scoreOriginalityCreativeDirection } from './criteria/originality-creative-direction.js';
import { scoreResponsivenessAdaptability } from './criteria/responsiveness-adaptability.js';
import { scoreOverallPolish } from './criteria/overall-polish.js';

export class HeuristicEngine {
  evaluate(metrics: PageMetrics): EvaluationResult {
    const startTime = Date.now();
    const domain = extractDomain(metrics.url);

    const criteriaScores = this.scoreAllCriteria(metrics);
    const criteriaRecord = Object.fromEntries(
      criteriaScores.map(c => [c.criterion, c])
    ) as Record<Criterion, CriterionScore>;

    const finalScore = average(criteriaScores.map(c => c.score));
    const rating = getScoreRating(finalScore);

    // Collect all sub-signals across all criteria
    const allSubSignals = criteriaScores.flatMap(c => c.subSignals);

    const topStrengths = allSubSignals
      .filter(s => s.score >= 8)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(s => `${s.label}: ${s.explanation}`);

    const topImprovements = allSubSignals
      .filter(s => s.score <= 5)
      .sort((a, b) => a.score - b.score)
      .slice(0, 3)
      .map(s => `${s.label}: ${s.explanation}`);

    const strongCount = criteriaScores.filter(c => c.score >= 8).length;
    const weakCount = criteriaScores.filter(c => c.score < 6).length;
    const verdict = `${rating} — ${strongCount} criteria excel${weakCount > 0 ? `, ${weakCount} need work` : ''}. Final: ${finalScore.toFixed(1)}/10.`;

    return {
      id: '', // set by API layer
      url: metrics.url,
      domain,
      scoringModel: 'heuristic',
      finalScore,
      rating,
      criteria: criteriaRecord,
      topStrengths,
      topImprovements,
      verdict,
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

  /** Get anchor scores for the AI engine to use as baselines */
  getAnchorScores(metrics: PageMetrics): AnchorScores {
    const criteriaScores = this.scoreAllCriteria(metrics);
    const anchors: AnchorScores = {};
    for (const c of criteriaScores) {
      anchors[c.criterion] = Object.fromEntries(
        c.subSignals.map(s => [s.key, s.score])
      );
    }
    return anchors;
  }

  private scoreAllCriteria(metrics: PageMetrics): CriterionScore[] {
    return [
      scoreVisualHierarchy(metrics.visualHierarchy),
      scoreTypography(metrics.typography),
      scoreColorSystem(metrics.color),
      scoreSpacingLayout(metrics.spacing),
      scoreConsistency(metrics.consistency),
      scoreMotionInteraction(metrics.motion),
      scoreImageryArtDirection(metrics.imagery),
      scoreOriginalityCreativeDirection({
        consistency: metrics.consistency,
        polish: metrics.polish,
        imagery: metrics.imagery,
      }),
      scoreResponsivenessAdaptability({
        responsiveness: metrics.responsiveness,
        typography: metrics.typography,
      }),
      scoreOverallPolish({
        polish: metrics.polish,
        spacing: metrics.spacing,
        consistency: metrics.consistency,
      }),
    ];
  }
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
