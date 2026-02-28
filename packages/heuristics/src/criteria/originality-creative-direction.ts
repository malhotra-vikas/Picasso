import type { SubSignalScore, CriterionScore } from '@picasso/shared';
import type { ConsistencyMetrics, PolishMetrics, ImageryMetrics } from '@picasso/shared';
import { ORIGINALITY_SIGNALS, clampScore, weightedAverage } from '@picasso/shared';

/**
 * Originality scoring is primarily qualitative — most sub-signals need AI visual analysis.
 * Heuristics provide anchor baselines using DOM proxies (design system evidence, custom assets).
 */
export interface OriginalityInputs {
  consistency: ConsistencyMetrics;
  polish: PolishMetrics;
  imagery: ImageryMetrics;
}

export function scoreOriginalityCreativeDirection(inputs: OriginalityInputs): CriterionScore {
  const { consistency: c, polish: p, imagery: img } = inputs;
  const subSignals: SubSignalScore[] = [];

  // 1. Signature Design Elements (25%)
  {
    // Proxies: custom CSS properties, inline SVGs, custom scrollbar/selection = unique touches
    let score = 5;
    const uniqueTouches = (p.hasCustomSelection ? 1 : 0) + (p.hasCustomScrollbar ? 1 : 0)
      + (img.inlineSVGCount >= 3 ? 1 : 0) + (c.cssCustomPropertyCount >= 15 ? 1 : 0);
    if (uniqueTouches >= 3) score = 9;
    else if (uniqueTouches >= 2) score = 7;
    else if (uniqueTouches >= 1) score = 6;
    subSignals.push({
      ...ORIGINALITY_SIGNALS[0], score: clampScore(score),
      explanation: `${uniqueTouches} signature design indicators detected (custom selection, scrollbar, SVGs, tokens). ${score >= 8 ? 'Unique visual identity present.' : 'Few distinctive design elements.'} (AI scoring recommended)`,
    });
  }

  // 2. Template Independence (20%)
  {
    // Proxy: if a known CSS framework is detected, it's harder to look template-free
    // Many CSS custom properties + custom assets suggest custom build
    let score = 5;
    if (!c.hasDesignSystem && c.cssCustomPropertyCount >= 20 && img.inlineSVGCount >= 3) score = 9;
    else if (c.cssCustomPropertyCount >= 15) score = 7;
    else if (c.hasDesignSystem) score = 5; // Framework detected — may look template-ish
    subSignals.push({
      ...ORIGINALITY_SIGNALS[1], score: clampScore(score),
      explanation: `${c.hasDesignSystem ? 'CSS framework detected — may look templated.' : 'No recognized framework.'} ${c.cssCustomPropertyCount} custom properties. ${score >= 8 ? 'Custom-built feel.' : 'Template independence needs AI assessment.'} (AI scoring recommended)`,
    });
  }

  // 3. Intentional Convention-Breaking (20%)
  {
    // Almost entirely qualitative — baseline score
    const score = 5;
    subSignals.push({
      ...ORIGINALITY_SIGNALS[2], score: clampScore(score),
      explanation: 'Convention-breaking is a qualitative assessment. Baseline score provided. (AI scoring recommended)',
    });
  }

  // 4. Brand Personality in Design (20%)
  {
    // Proxy: custom colors + custom assets + consistent tokens suggest brand intention
    let score = 5;
    const brandIndicators = (c.cssCustomPropertyCount >= 10 ? 1 : 0)
      + (img.inlineSVGCount >= 2 ? 1 : 0)
      + (p.hasCustomSelection ? 1 : 0);
    if (brandIndicators >= 3) score = 8;
    else if (brandIndicators >= 2) score = 7;
    else if (brandIndicators >= 1) score = 6;
    subSignals.push({
      ...ORIGINALITY_SIGNALS[3], score: clampScore(score),
      explanation: `${brandIndicators} brand personality indicators. ${score >= 8 ? 'Design reflects brand personality.' : 'Brand personality in design needs AI assessment.'} (AI scoring recommended)`,
    });
  }

  // 5. Trend Awareness Without Dependence (15%)
  {
    // Baseline — requires visual analysis
    const score = 5;
    subSignals.push({
      ...ORIGINALITY_SIGNALS[4], score: clampScore(score),
      explanation: 'Trend awareness assessment requires visual analysis. Baseline score provided. (AI scoring recommended)',
    });
  }

  const score = weightedAverage(subSignals.map(s => ({ value: s.score, weight: s.weight })));

  return {
    criterion: 'originalityCreativeDirection',
    label: 'Originality & Creative Direction',
    score,
    subSignals,
    keySignal: 'If you removed the logo, you could still identify the brand from the design alone.',
  };
}
