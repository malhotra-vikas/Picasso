import type { SubSignalScore, CriterionScore } from '@picasso/shared';
import type { ResponsivenessMetrics, TypographyMetrics } from '@picasso/shared';
import { RESPONSIVENESS_SIGNALS, clampScore, weightedAverage } from '@picasso/shared';

export interface ResponsivenessInputs {
  responsiveness: ResponsivenessMetrics;
  typography: TypographyMetrics;
}

export function scoreResponsivenessAdaptability(inputs: ResponsivenessInputs): CriterionScore {
  const { responsiveness: r, typography: t } = inputs;
  const subSignals: SubSignalScore[] = [];

  // 1. Mobile-First Design Thinking (25%)
  {
    let score = 4;
    if (r.hasViewportMeta && r.hasMobileNav && r.mediaQueryCount >= 3) score = 10;
    else if (r.hasViewportMeta && r.hasMobileNav) score = 8;
    else if (r.hasViewportMeta && r.mediaQueryCount >= 2) score = 7;
    else if (r.hasViewportMeta) score = 5;
    subSignals.push({
      ...RESPONSIVENESS_SIGNALS[0], score: clampScore(score),
      explanation: `Viewport meta: ${r.hasViewportMeta ? 'yes' : 'no'}. Mobile nav: ${r.hasMobileNav ? 'yes' : 'no'}. ${r.mediaQueryCount} media queries. ${score >= 8 ? 'Strong mobile-first approach.' : 'Mobile experience needs more intentional design.'}`,
    });
  }

  // 2. Typography Adaptation (20%)
  {
    let score = 5;
    if (t.usesFluidType) score = 10;
    else if (t.responsiveTypeSizeSteps >= 3) score = 8;
    else if (t.responsiveTypeSizeSteps >= 1) score = 6;
    // Also consider relative unit usage
    if (r.relativeUnitUsage >= 0.7 && score < 8) score = Math.min(score + 1, 10);
    subSignals.push({
      ...RESPONSIVENESS_SIGNALS[1], score: clampScore(score),
      explanation: `${t.usesFluidType ? 'Fluid typography (clamp/vw) detected.' : `${t.responsiveTypeSizeSteps} responsive font steps.`} ${Math.round(r.relativeUnitUsage * 100)}% relative unit usage. ${score >= 8 ? 'Typography adapts smoothly.' : 'Type scaling across breakpoints could improve.'}`,
    });
  }

  // 3. Touch Target Compliance (20%)
  {
    let score = 5;
    if (r.totalTouchTargets > 0) {
      const complianceRatio = 1 - (r.smallTouchTargets / r.totalTouchTargets);
      score = complianceRatio >= 0.95 ? 10
        : complianceRatio >= 0.85 ? 8
        : complianceRatio >= 0.7 ? 6
        : complianceRatio >= 0.5 ? 4 : 2;
    }
    subSignals.push({
      ...RESPONSIVENESS_SIGNALS[2], score: clampScore(score),
      explanation: `${r.smallTouchTargets}/${r.totalTouchTargets} interactive elements below 44px minimum. ${score >= 8 ? 'Touch targets are accessible.' : 'Some touch targets are too small.'}`,
    });
  }

  // 4. Navigation Adaptation (15%)
  {
    const score = r.hasMobileNav ? 9 : 4;
    subSignals.push({
      ...RESPONSIVENESS_SIGNALS[3], score: clampScore(score),
      explanation: `${r.hasMobileNav ? 'Mobile navigation pattern detected (hamburger/drawer).' : 'No mobile-specific navigation found.'} ${score >= 8 ? 'Navigation adapts to mobile.' : 'Consider adding a mobile navigation pattern.'}`,
    });
  }

  // 5. Image Optimization (10%)
  {
    const score = r.usesResponsiveImages ? 9 : 4;
    subSignals.push({
      ...RESPONSIVENESS_SIGNALS[4], score: clampScore(score),
      explanation: `${r.usesResponsiveImages ? 'Responsive images (srcset/picture) detected.' : 'No responsive image techniques found.'} ${score >= 8 ? 'Images optimized for different viewports.' : 'Consider using srcset or picture element.'}`,
    });
  }

  // 6. Breakpoint Quality (10%)
  {
    const bpCount = r.breakpoints.length;
    let score = bpCount >= 4 ? 10
      : bpCount >= 3 ? 8
      : bpCount >= 2 ? 6
      : bpCount >= 1 ? 5 : 3;
    subSignals.push({
      ...RESPONSIVENESS_SIGNALS[5], score: clampScore(score),
      explanation: `${bpCount} breakpoints detected${bpCount > 0 ? ` (${r.breakpoints.join(', ')}px)` : ''}. ${score >= 8 ? 'Smooth breakpoint coverage.' : 'May have awkward in-between states.'}`,
    });
  }

  const score = weightedAverage(subSignals.map(s => ({ value: s.score, weight: s.weight })));

  return {
    criterion: 'responsivenessAdaptability',
    label: 'Responsiveness & Adaptability',
    score,
    subSignals,
    keySignal: 'Open on phone, tablet, and desktop — every size looks like it was designed first for that device.',
  };
}
