import type { SubScore, EngagementMetrics } from '@picasso/shared';
import { clampScore } from '@picasso/shared';

export function scoreContentDensity(metrics: EngagementMetrics): SubScore {
  let score = 5;

  // Word count: 300-3000 is a good range for a landing page
  if (metrics.wordCount >= 300 && metrics.wordCount <= 3000) score += 3;
  else if (metrics.wordCount >= 100 && metrics.wordCount <= 5000) score += 1;
  else if (metrics.wordCount < 50) score -= 2;

  // Reading time: 1-10 min is ideal
  if (metrics.estimatedReadingTimeMin >= 1 && metrics.estimatedReadingTimeMin <= 10) score += 2;

  return {
    name: 'contentDensity',
    score: clampScore(score),
    explanation: `${metrics.wordCount} words, ~${metrics.estimatedReadingTimeMin} min read. ${metrics.wordCount < 100 ? 'Very thin content.' : metrics.wordCount > 5000 ? 'Very long page — consider breaking into sections.' : 'Good content volume.'}`,
    evidence: {
      wordCount: metrics.wordCount,
      readingTimeMin: metrics.estimatedReadingTimeMin,
    },
  };
}
