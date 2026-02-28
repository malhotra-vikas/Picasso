import type { SubScore, DesignMetrics } from '@picasso/shared';
import { clampScore, weightedAverage } from '@picasso/shared';
import { boolScore } from '../utils/scoring-helpers.js';

export function scoreVisualHierarchy(metrics: DesignMetrics): SubScore {
  const { typography, layout } = metrics;

  // Has h1 tag
  const hasH1 = typography.headingLevelsUsed.includes('h1');
  const h1Score = boolScore(hasH1, 9, 3);

  // Heading nesting depth
  const headingLevels = typography.headingLevelsUsed.length;
  const nestingScore = headingLevels >= 3 ? 9 : headingLevels >= 2 ? 7 : headingLevels >= 1 ? 5 : 2;

  // Section structure
  const sectionScore = layout.estimatedSectionCount >= 4
    ? 9
    : layout.estimatedSectionCount >= 2
      ? 7
      : layout.estimatedSectionCount >= 1
        ? 5
        : 3;

  const score = weightedAverage([
    { value: h1Score, weight: 0.4 },
    { value: nestingScore, weight: 0.3 },
    { value: sectionScore, weight: 0.3 },
  ]);

  return {
    name: 'visualHierarchy',
    score,
    explanation: `${hasH1 ? 'Has a clear H1 heading.' : 'Missing H1 heading.'} ${headingLevels} heading levels used. ${layout.estimatedSectionCount} content sections detected.`,
    evidence: {
      hasH1,
      headingLevels,
      sectionCount: layout.estimatedSectionCount,
    },
  };
}
