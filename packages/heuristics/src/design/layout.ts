import type { SubScore, LayoutMetrics } from '@picasso/shared';
import { weightedAverage } from '@picasso/shared';
import { boolScore, ratioScore } from '../utils/scoring-helpers.js';

export function scoreLayoutConsistency(metrics: LayoutMetrics): SubScore {
  const gridFlexScore = metrics.hasGridUsage || metrics.hasFlexboxUsage
    ? (metrics.hasGridUsage && metrics.hasFlexboxUsage ? 10 : 8)
    : 4;

  const alignmentScore = ratioScore(metrics.alignmentConsistency);

  // Optimal line length: 45-75 characters
  let lineLengthScore = 5;
  if (metrics.avgLineLengthChars >= 45 && metrics.avgLineLengthChars <= 75) {
    lineLengthScore = 10;
  } else if (metrics.avgLineLengthChars >= 35 && metrics.avgLineLengthChars <= 90) {
    lineLengthScore = 7;
  } else if (metrics.avgLineLengthChars > 0) {
    lineLengthScore = 4;
  }

  const score = weightedAverage([
    { value: gridFlexScore, weight: 0.3 },
    { value: alignmentScore, weight: 0.4 },
    { value: lineLengthScore, weight: 0.3 },
  ]);

  return {
    name: 'layoutConsistency',
    score,
    explanation: `${metrics.hasGridUsage ? 'Uses CSS Grid.' : ''} ${metrics.hasFlexboxUsage ? 'Uses Flexbox.' : ''} Alignment consistency: ${Math.round(metrics.alignmentConsistency * 100)}%. Avg line length: ${metrics.avgLineLengthChars} chars.`,
    evidence: {
      hasGrid: metrics.hasGridUsage,
      hasFlex: metrics.hasFlexboxUsage,
      alignmentConsistency: metrics.alignmentConsistency,
      avgLineLength: metrics.avgLineLengthChars,
    },
  };
}
