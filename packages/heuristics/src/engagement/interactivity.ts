import type { SubScore, EngagementMetrics } from '@picasso/shared';
import { clampScore } from '@picasso/shared';

export function scoreInteractivity(metrics: EngagementMetrics): SubScore {
  let score = 4;

  // Interactive elements
  if (metrics.interactiveElementCount >= 5) score += 2;
  if (metrics.interactiveElementCount >= 15) score += 1;

  // CSS animations
  if (metrics.cssAnimationCount >= 1) score += 1;
  if (metrics.cssTransitionCount >= 3) score += 1;

  // Video presence
  if (metrics.videoCount >= 1) score += 1;

  return {
    name: 'interactivity',
    score: clampScore(score),
    explanation: `${metrics.interactiveElementCount} interactive elements, ${metrics.cssAnimationCount} animations, ${metrics.cssTransitionCount} transitions. ${metrics.videoCount > 0 ? 'Has video content.' : 'No video content.'} ${score >= 7 ? 'Good interactivity.' : 'Consider adding more interactive elements.'}`,
    evidence: {
      interactiveElements: metrics.interactiveElementCount,
      animations: metrics.cssAnimationCount,
      transitions: metrics.cssTransitionCount,
      videos: metrics.videoCount,
    },
  };
}
