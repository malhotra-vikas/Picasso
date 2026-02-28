import type { SubScore, EngagementMetrics } from '@picasso/shared';
import { clampScore } from '@picasso/shared';

export function scoreLoadPerformance(metrics: EngagementMetrics): SubScore {
  let score = 8; // Start high, penalize issues

  // Third-party scripts are a major performance drag
  if (metrics.thirdPartyScriptEstimate > 15) score -= 3;
  else if (metrics.thirdPartyScriptEstimate > 8) score -= 2;
  else if (metrics.thirdPartyScriptEstimate > 4) score -= 1;

  // Lazy loading adoption
  if (metrics.imageCount > 3) {
    const lazyRatio = metrics.lazyLoadedImageCount / metrics.imageCount;
    if (lazyRatio >= 0.5) score += 1;
    else if (lazyRatio === 0 && metrics.imageCount > 5) score -= 1;
  }

  return {
    name: 'loadPerformance',
    score: clampScore(score),
    explanation: `${metrics.thirdPartyScriptEstimate} third-party scripts. ${metrics.lazyLoadedImageCount}/${metrics.imageCount} images lazy-loaded. ${score >= 7 ? 'Good performance indicators.' : 'Performance could be improved — reduce third-party scripts and optimize images.'}`,
    evidence: {
      thirdPartyScripts: metrics.thirdPartyScriptEstimate,
      totalImages: metrics.imageCount,
      lazyLoadedImages: metrics.lazyLoadedImageCount,
    },
  };
}
