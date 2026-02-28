import type { SubScore, SpacingMetrics } from '@picasso/shared';
import { clampScore, weightedAverage } from '@picasso/shared';
import { boolScore } from '../utils/scoring-helpers.js';

export function scoreSpacing(metrics: SpacingMetrics): SubScore {
  const scaleScore = boolScore(metrics.usesConsistentScale, 9, 5);
  const consistencyScore = measureConsistency(metrics.marginValues, metrics.paddingValues);

  const score = weightedAverage([
    { value: scaleScore, weight: 0.5 },
    { value: consistencyScore, weight: 0.5 },
  ]);

  return {
    name: 'spacing',
    score,
    explanation: `${metrics.usesConsistentScale ? 'Uses a consistent spacing scale (multiples of 4px).' : 'Spacing values are inconsistent.'} ${consistencyScore >= 7 ? 'Vertical rhythm is good.' : 'Vertical rhythm could be improved.'}`,
    evidence: {
      usesConsistentScale: metrics.usesConsistentScale,
      uniqueMarginValues: new Set(metrics.marginValues).size,
      uniquePaddingValues: new Set(metrics.paddingValues).size,
    },
  };
}

function measureConsistency(margins: number[], paddings: number[]): number {
  const all = [...margins, ...paddings].filter((v) => v > 0);
  if (all.length === 0) return 5;

  const uniqueValues = new Set(all);
  // Fewer unique spacing values = more consistent
  const ratio = 1 - Math.min(uniqueValues.size / all.length, 1);
  return clampScore(Math.round(ratio * 8 + 2));
}
