import type { SubScore, EngagementMetrics } from '@picasso/shared';
import { clampScore } from '@picasso/shared';

export function scoreMediaRichness(metrics: EngagementMetrics): SubScore {
  let score = 4;

  // Images present
  if (metrics.imageCount >= 1) score += 1;
  if (metrics.imageCount >= 3) score += 1;
  if (metrics.imageCount >= 5) score += 1;

  // Alt text coverage
  if (metrics.imageCount > 0) {
    const altRatio = metrics.imageWithAltCount / metrics.imageCount;
    if (altRatio >= 0.9) score += 2;
    else if (altRatio >= 0.5) score += 1;
  }

  // Video bonus
  if (metrics.videoCount >= 1) score += 1;

  return {
    name: 'mediaRichness',
    score: clampScore(score),
    explanation: `${metrics.imageCount} images (${metrics.imageWithAltCount} with alt text), ${metrics.videoCount} videos. ${metrics.imageCount === 0 ? 'No images found — consider adding visuals.' : `${Math.round((metrics.imageWithAltCount / Math.max(metrics.imageCount, 1)) * 100)}% alt text coverage.`}`,
    evidence: {
      images: metrics.imageCount,
      imagesWithAlt: metrics.imageWithAltCount,
      videos: metrics.videoCount,
      altCoverage: metrics.imageCount > 0 ? metrics.imageWithAltCount / metrics.imageCount : 0,
    },
  };
}
