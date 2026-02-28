import type { SubSignalScore, CriterionScore } from '@picasso/shared';
import type { PolishMetrics, SpacingMetrics, ConsistencyMetrics } from '@picasso/shared';
import { OVERALL_POLISH_SIGNALS, clampScore, weightedAverage } from '@picasso/shared';

export interface PolishInputs {
  polish: PolishMetrics;
  spacing: SpacingMetrics;
  consistency: ConsistencyMetrics;
}

export function scoreOverallPolish(inputs: PolishInputs): CriterionScore {
  const { polish: p, spacing: s, consistency: c } = inputs;
  const subSignals: SubSignalScore[] = [];

  // 1. Zero Visual Inconsistencies (20%)
  {
    // Proxy: alignment variance + component uniformity
    const totalVariants = c.uniqueButtonStyles + c.uniqueCardStyles + c.uniqueInputStyles;
    let score = 5;
    if (s.alignmentVariance <= 2 && totalVariants <= 4) score = 10;
    else if (s.alignmentVariance <= 5 && totalVariants <= 6) score = 8;
    else if (s.alignmentVariance <= 10 && totalVariants <= 9) score = 6;
    else score = 4;
    subSignals.push({
      ...OVERALL_POLISH_SIGNALS[0], score: clampScore(score),
      explanation: `Alignment variance: ${s.alignmentVariance.toFixed(1)}px. ${totalVariants} component style variants. ${score >= 8 ? 'Pixel-perfect consistency.' : 'Some visual inconsistencies detected.'}`,
    });
  }

  // 2. Edge-Case Handling (20%)
  {
    let score = 5;
    if (p.hasLoadingStates) score += 3;
    if (p.consoleErrors === 0) score += 2;
    else if (p.consoleErrors <= 2) score += 1;
    subSignals.push({
      ...OVERALL_POLISH_SIGNALS[1], score: clampScore(score),
      explanation: `${p.hasLoadingStates ? 'Loading/skeleton states detected.' : 'No loading states found.'} ${p.consoleErrors} console errors. ${score >= 8 ? 'Edge cases handled.' : 'Loading states and error handling need attention.'}`,
    });
  }

  // 3. Meta & Social Details (15%)
  {
    const metaCount = (p.hasFavicon ? 1 : 0) + (p.hasOGTags ? 1 : 0) + (p.hasMetaDescription ? 1 : 0);
    let score = metaCount === 3 ? 10
      : metaCount === 2 ? 7
      : metaCount === 1 ? 5 : 2;
    subSignals.push({
      ...OVERALL_POLISH_SIGNALS[2], score: clampScore(score),
      explanation: `Favicon: ${p.hasFavicon ? 'yes' : 'no'}, OG tags: ${p.hasOGTags ? 'yes' : 'no'}, Meta description: ${p.hasMetaDescription ? 'yes' : 'no'}. ${score >= 8 ? 'Social/meta details polished.' : 'Missing important meta details.'}`,
    });
  }

  // 4. Performance-Visual Balance (15%)
  {
    let score = 5;
    if (p.usesLazyLoading) score += 2;
    if (p.domElementCount <= 1500) score += 2;
    else if (p.domElementCount <= 3000) score += 1;
    if (p.thirdPartyScriptCount <= 5) score += 1;
    subSignals.push({
      ...OVERALL_POLISH_SIGNALS[3], score: clampScore(score),
      explanation: `${p.domElementCount} DOM elements. ${p.thirdPartyScriptCount} third-party scripts. Lazy loading: ${p.usesLazyLoading ? 'yes' : 'no'}. ${score >= 8 ? 'Good performance-visual balance.' : 'Performance optimizations could improve.'}`,
    });
  }

  // 5. Cross-Browser Consistency (15%)
  {
    // Can't truly test cross-browser from DOM alone — proxy: console errors + standard CSS usage
    let score = 6;
    if (p.consoleErrors === 0) score = 8;
    else if (p.consoleErrors <= 3) score = 6;
    else score = 4;
    subSignals.push({
      ...OVERALL_POLISH_SIGNALS[4], score: clampScore(score),
      explanation: `${p.consoleErrors} console errors detected. ${score >= 8 ? 'Likely consistent cross-browser.' : 'Console errors suggest potential cross-browser issues.'} (Full assessment requires multi-browser testing)`,
    });
  }

  // 6. Micro-Detail Craft (15%)
  {
    const microDetails = (p.hasCustomSelection ? 1 : 0) + (p.hasCustomScrollbar ? 1 : 0)
      + (p.hasFavicon ? 1 : 0) + (p.hasLoadingStates ? 1 : 0);
    let score = microDetails >= 4 ? 10
      : microDetails >= 3 ? 8
      : microDetails >= 2 ? 6
      : microDetails >= 1 ? 5 : 3;
    subSignals.push({
      ...OVERALL_POLISH_SIGNALS[5], score: clampScore(score),
      explanation: `Micro-details: custom selection: ${p.hasCustomSelection ? 'yes' : 'no'}, custom scrollbar: ${p.hasCustomScrollbar ? 'yes' : 'no'}, loading states: ${p.hasLoadingStates ? 'yes' : 'no'}. ${score >= 8 ? 'Every detail is considered.' : 'Micro-details could be more refined.'}`,
    });
  }

  const score = weightedAverage(subSignals.map(s => ({ value: s.score, weight: s.weight })));

  return {
    criterion: 'overallPolish',
    label: 'Overall Polish',
    score,
    subSignals,
    keySignal: 'Nothing is broken, nothing is default — every pixel has been considered.',
  };
}
