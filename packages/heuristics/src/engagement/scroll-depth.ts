import type { SubScore, EngagementMetrics } from '@picasso/shared';
import { clampScore } from '@picasso/shared';

export function scoreScrollDepthSignals(metrics: EngagementMetrics): SubScore {
  let score = 4;

  // Content sections (indicates structured, scrollable content)
  if (metrics.sectionCount >= 3) score += 2;
  else if (metrics.sectionCount >= 1) score += 1;

  // Sticky navigation (helps users navigate long pages)
  if (metrics.hasStickyNav) score += 2;

  // Scroll progress indicator
  if (metrics.hasScrollProgressIndicator) score += 1;

  // Enough content to warrant scrolling
  if (metrics.wordCount >= 500) score += 1;

  return {
    name: 'scrollDepthSignals',
    score: clampScore(score),
    explanation: `${metrics.sectionCount} content sections. ${metrics.hasStickyNav ? 'Has sticky navigation.' : 'No sticky navigation.'} ${metrics.hasScrollProgressIndicator ? 'Has scroll progress indicator.' : 'No scroll progress indicator.'}`,
    evidence: {
      sections: metrics.sectionCount,
      stickyNav: metrics.hasStickyNav,
      scrollProgress: metrics.hasScrollProgressIndicator,
    },
  };
}
