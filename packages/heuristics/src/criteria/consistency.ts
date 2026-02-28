import type { SubSignalScore, CriterionScore } from '@picasso/shared';
import type { ConsistencyMetrics } from '@picasso/shared';
import { CONSISTENCY_SIGNALS, clampScore, weightedAverage } from '@picasso/shared';

export function scoreConsistency(m: ConsistencyMetrics): CriterionScore {
  const subSignals: SubSignalScore[] = [];

  // 1. Component Uniformity (25%)
  {
    // Fewer unique styles = more uniform. Ideal: 1-2 button styles, 1-2 card styles, 1-2 input styles
    const totalVariants = m.uniqueButtonStyles + m.uniqueCardStyles + m.uniqueInputStyles;
    let score = totalVariants <= 4 ? 10
      : totalVariants <= 6 ? 8
      : totalVariants <= 9 ? 6
      : totalVariants <= 12 ? 4 : 2;
    subSignals.push({
      ...CONSISTENCY_SIGNALS[0], score: clampScore(score),
      explanation: `${m.uniqueButtonStyles} button styles, ${m.uniqueCardStyles} card styles, ${m.uniqueInputStyles} input styles. ${score >= 8 ? 'Highly uniform components.' : 'Too many one-off component variants.'}`,
    });
  }

  // 2. Interaction Pattern Reuse (20%)
  {
    const hoverRatio = m.totalInteractiveElements > 0
      ? m.interactiveElementsWithHover / m.totalInteractiveElements
      : 0;
    let score = hoverRatio >= 0.9 ? 10
      : hoverRatio >= 0.7 ? 8
      : hoverRatio >= 0.5 ? 6
      : hoverRatio >= 0.3 ? 4 : 2;
    subSignals.push({
      ...CONSISTENCY_SIGNALS[1], score: clampScore(score),
      explanation: `${Math.round(hoverRatio * 100)}% of interactive elements have hover/focus states. ${score >= 8 ? 'Consistent interaction patterns.' : 'Many interactive elements lack hover/focus states.'}`,
    });
  }

  // 3. Visual Token Consistency (20%)
  {
    // Fewer unique border-radii, shadows, opacities = more consistent
    const tokenVariants = m.uniqueBorderRadii + m.uniqueBoxShadows + m.uniqueOpacityValues;
    let score = tokenVariants <= 5 ? 10
      : tokenVariants <= 8 ? 8
      : tokenVariants <= 12 ? 6
      : tokenVariants <= 16 ? 4 : 2;
    subSignals.push({
      ...CONSISTENCY_SIGNALS[2], score: clampScore(score),
      explanation: `${m.uniqueBorderRadii} border-radius values, ${m.uniqueBoxShadows} shadows, ${m.uniqueOpacityValues} opacity values. ${score >= 8 ? 'Uniform visual tokens.' : 'Too many visual token variants.'}`,
    });
  }

  // 4. Navigation Predictability (15%)
  {
    const score = m.navConsistency ? 9 : 4;
    subSignals.push({
      ...CONSISTENCY_SIGNALS[3], score: clampScore(score),
      explanation: `${m.navConsistency ? 'Navigation follows a consistent pattern.' : 'Navigation structure varies across the page.'} ${score >= 8 ? 'Predictable wayfinding.' : 'Nav could be more predictable.'}`,
    });
  }

  // 5. Content Template Adherence (10%)
  {
    // Proxy: low component variance + nav consistency suggests template adherence
    const totalVariants = m.uniqueButtonStyles + m.uniqueCardStyles + m.uniqueInputStyles;
    let score = totalVariants <= 4 && m.navConsistency ? 9
      : totalVariants <= 6 ? 7
      : totalVariants <= 10 ? 5 : 3;
    subSignals.push({
      ...CONSISTENCY_SIGNALS[4], score: clampScore(score),
      explanation: `${score >= 8 ? 'Page sections follow consistent templates.' : 'Layout templates vary across sections.'}`,
    });
  }

  // 6. Design System Evidence (10%)
  {
    let score = 4;
    if (m.hasDesignSystem) score = 9;
    else if (m.cssCustomPropertyCount >= 20) score = 8;
    else if (m.cssCustomPropertyCount >= 10) score = 6;
    else if (m.cssCustomPropertyCount >= 3) score = 5;
    subSignals.push({
      ...CONSISTENCY_SIGNALS[5], score: clampScore(score),
      explanation: `${m.hasDesignSystem ? 'Design system / CSS framework detected.' : `${m.cssCustomPropertyCount} CSS custom properties found.`} ${score >= 8 ? 'Built on a component library.' : 'No clear design system evidence.'}`,
    });
  }

  const score = weightedAverage(subSignals.map(s => ({ value: s.score, weight: s.weight })));

  return {
    criterion: 'consistency',
    label: 'Consistency',
    score,
    subSignals,
    keySignal: 'You could screenshot any two pages and overlay them — spacing, type, and components would match.',
  };
}
