import type { SubSignalScore, CriterionScore } from '@picasso/shared';
import type { ImageryMetrics } from '@picasso/shared';
import { IMAGERY_ART_DIRECTION_SIGNALS, clampScore, weightedAverage } from '@picasso/shared';

export function scoreImageryArtDirection(m: ImageryMetrics): CriterionScore {
  const subSignals: SubSignalScore[] = [];

  // 1. Cohesive Visual Style (25%)
  {
    // Hard to measure algorithmically — use proxies: mix of SVG + raster, inline SVGs suggest custom work
    let score = 5;
    const hasCustomAssets = m.inlineSVGCount >= 3 || m.svgCount >= 5;
    const hasMedia = m.totalImages >= 3;
    if (hasCustomAssets && hasMedia) score = 8;
    else if (hasCustomAssets || hasMedia) score = 6;
    subSignals.push({
      ...IMAGERY_ART_DIRECTION_SIGNALS[0], score: clampScore(score),
      explanation: `${m.totalImages} images, ${m.svgCount} SVGs, ${m.inlineSVGCount} inline SVGs. ${score >= 8 ? 'Custom assets suggest cohesive visual style.' : 'Visual style coherence needs AI assessment.'} (AI scoring recommended)`,
    });
  }

  // 2. No Generic Stock Imagery (20%)
  {
    // Proxy: presence of inline SVGs and low stock indicators. True detection needs AI.
    let score = 5;
    if (m.inlineSVGCount >= 5) score = 8; // Many inline SVGs = likely custom
    else if (m.svgCount >= 3) score = 7;
    subSignals.push({
      ...IMAGERY_ART_DIRECTION_SIGNALS[1], score: clampScore(score),
      explanation: `${m.inlineSVGCount} inline SVGs suggest custom assets. ${score >= 8 ? 'Likely uses custom imagery.' : 'Stock imagery detection requires AI analysis.'} (AI scoring recommended)`,
    });
  }

  // 3. Message Reinforcement (20%)
  {
    // Baseline: can't determine message relevance algorithmically
    const score = m.totalImages > 0 ? 5 : 4;
    subSignals.push({
      ...IMAGERY_ART_DIRECTION_SIGNALS[2], score: clampScore(score),
      explanation: `${m.totalImages} images present. Message reinforcement requires visual-semantic analysis. (AI scoring recommended)`,
    });
  }

  // 4. Technical Quality (15%)
  {
    let score = 8;
    if (m.totalImages > 0) {
      const lowQualityRatio = m.lowQualityImageCount / m.totalImages;
      score = lowQualityRatio === 0 ? 10
        : lowQualityRatio <= 0.1 ? 8
        : lowQualityRatio <= 0.3 ? 6 : 4;
    }
    subSignals.push({
      ...IMAGERY_ART_DIRECTION_SIGNALS[3], score: clampScore(score),
      explanation: `${m.lowQualityImageCount}/${m.totalImages} images appear low quality. ${score >= 8 ? 'Images are crisp and properly sized.' : 'Some images have quality issues.'}`,
    });
  }

  // 5. Alt Text & Accessibility (10%)
  {
    const total = m.totalImages;
    let score = 5;
    if (total > 0) {
      const accessibleRatio = (m.imagesWithAlt + m.imagesWithDecorativeAlt) / total;
      score = accessibleRatio >= 0.95 ? 10
        : accessibleRatio >= 0.8 ? 8
        : accessibleRatio >= 0.6 ? 6
        : accessibleRatio >= 0.3 ? 4 : 2;
    }
    subSignals.push({
      ...IMAGERY_ART_DIRECTION_SIGNALS[4], score: clampScore(score),
      explanation: `${m.imagesWithAlt} images have alt text, ${m.imagesWithDecorativeAlt} marked decorative, ${m.imagesWithoutAlt} missing alt. ${score >= 8 ? 'Strong image accessibility.' : 'Many images lack alt text.'}`,
    });
  }

  // 6. Illustration System (10%)
  {
    let score = 4;
    if (m.inlineSVGCount >= 10) score = 10;
    else if (m.inlineSVGCount >= 5) score = 8;
    else if (m.inlineSVGCount >= 2) score = 6;
    else if (m.svgCount >= 3) score = 5;
    subSignals.push({
      ...IMAGERY_ART_DIRECTION_SIGNALS[5], score: clampScore(score),
      explanation: `${m.inlineSVGCount} inline SVGs, ${m.svgCount} total SVGs. ${score >= 8 ? 'Rich illustration system detected.' : 'Limited custom illustration presence.'}`,
    });
  }

  const score = weightedAverage(subSignals.map(s => ({ value: s.score, weight: s.weight })));

  return {
    criterion: 'imageryArtDirection',
    label: 'Imagery & Art Direction',
    score,
    subSignals,
    keySignal: 'Every image looks like it was shot for this brand — nothing feels borrowed or generic.',
  };
}
