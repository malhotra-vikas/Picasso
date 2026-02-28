import type { SubScore, ConversionMetrics } from '@picasso/shared';
import { clampScore } from '@picasso/shared';

export function scoreValuePropClarity(metrics: ConversionMetrics): SubScore {
  let score = 3;

  // Has hero section with H1 above fold
  if (metrics.hasHeroSection) score += 2;

  // H1 text quality
  const h1 = metrics.heroHeadingText;
  if (h1.length > 0) {
    score += 1;
    // Optimal H1 length: 20-80 characters
    if (h1.length >= 20 && h1.length <= 80) score += 2;
    else if (h1.length >= 10 && h1.length <= 120) score += 1;
  }

  // Has supporting subheading
  if (metrics.heroSubheadingText.length > 10) score += 2;

  return {
    name: 'valuePropClarity',
    score: clampScore(score),
    explanation: `${metrics.hasHeroSection ? 'Hero section with H1 detected above the fold.' : 'No clear hero section detected.'} ${h1 ? `Headline: "${h1.substring(0, 60)}${h1.length > 60 ? '...' : ''}"` : 'No H1 heading found.'} ${metrics.heroSubheadingText ? 'Has supporting subheadline.' : 'No supporting subheadline.'}`,
    evidence: {
      hasHero: metrics.hasHeroSection,
      h1Length: h1.length,
      hasSubheading: metrics.heroSubheadingText.length > 0,
    },
  };
}
