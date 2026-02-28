import type { SubSignalScore, CriterionScore } from '@picasso/shared';
import type { VisualHierarchyMetrics } from '@picasso/shared';
import { VISUAL_HIERARCHY_SIGNALS, clampScore, weightedAverage } from '@picasso/shared';

export function scoreVisualHierarchy(m: VisualHierarchyMetrics): CriterionScore {
  const subSignals: SubSignalScore[] = [];

  // 1. Single Dominant Element Per Section (20%)
  {
    const avgFocal = m.focalPointsPerSection.length > 0
      ? m.focalPointsPerSection.reduce((a, b) => a + b, 0) / m.focalPointsPerSection.length
      : 2;
    // Ideal: 1 focal point per section. 2+ competing = lower score
    let score = 10;
    if (avgFocal > 1.5) score = 7;
    if (avgFocal > 2) score = 5;
    if (avgFocal > 3) score = 3;
    subSignals.push({
      ...VISUAL_HIERARCHY_SIGNALS[0], score: clampScore(score),
      explanation: `Average ${avgFocal.toFixed(1)} focal points per section. ${score >= 8 ? 'Clear single focus per section.' : 'Competing elements reduce clarity.'}`,
    });
  }

  // 2. Typographic Scale Differentiation (20%)
  {
    const levels = m.distinctSizeLevels;
    let score = levels >= 4 ? 10 : levels === 3 ? 8 : levels === 2 ? 5 : 3;
    // Check ratios are intentional (not just 1-2px differences)
    const goodRatios = m.headingSizeRatios.filter(r => r >= 1.15 && r <= 2.0).length;
    if (m.headingSizeRatios.length > 0 && goodRatios === m.headingSizeRatios.length) score = Math.min(score + 1, 10);
    subSignals.push({
      ...VISUAL_HIERARCHY_SIGNALS[1], score: clampScore(score),
      explanation: `${levels} distinct size levels. ${goodRatios}/${m.headingSizeRatios.length} heading ratios in ideal range. ${score >= 8 ? 'Strong typographic scale.' : 'Size differentiation needs more contrast.'}`,
    });
  }

  // 3. Scannable Reading Pattern (20%)
  {
    // Structured layout = follows a predictable pattern
    let score = m.hasStructuredLayout ? 8 : 5;
    if (m.totalSections >= 3) score += 1;
    if (m.groupedSections >= m.totalSections * 0.7) score += 1;
    subSignals.push({
      ...VISUAL_HIERARCHY_SIGNALS[2], score: clampScore(score),
      explanation: `${m.hasStructuredLayout ? 'Structured' : 'Unstructured'} layout with ${m.totalSections} sections. ${score >= 8 ? 'Scannable reading pattern.' : 'Layout could be more predictable.'}`,
    });
  }

  // 4. CTA Prominence (20%)
  {
    const ctas = m.ctaElements;
    let score = 4;
    if (ctas.length >= 1) score += 2;
    const prominentCTAs = ctas.filter(c => c.hasContrastBg && c.fontSize >= 16);
    if (prominentCTAs.length >= 1) score += 2;
    // Check if primary CTA is visually dominant in its section
    if (prominentCTAs.length >= 1 && prominentCTAs[0].fontSize >= 18) score += 1;
    // Penalize if too many equally-prominent CTAs
    if (prominentCTAs.length > 3) score -= 1;
    subSignals.push({
      ...VISUAL_HIERARCHY_SIGNALS[3], score: clampScore(score),
      explanation: `${ctas.length} CTAs found, ${prominentCTAs.length} visually prominent. ${score >= 8 ? 'Clear CTA hierarchy.' : 'CTA prominence could be improved.'}`,
    });
  }

  // 5. Content Grouping (20%)
  {
    const groupRatio = m.totalSections > 0 ? m.groupedSections / m.totalSections : 0;
    let score = groupRatio >= 0.8 ? 9 : groupRatio >= 0.6 ? 7 : groupRatio >= 0.4 ? 5 : 3;
    if (m.totalSections >= 3) score = Math.min(score + 1, 10);
    subSignals.push({
      ...VISUAL_HIERARCHY_SIGNALS[4], score: clampScore(score),
      explanation: `${m.groupedSections}/${m.totalSections} sections use visual grouping. ${score >= 8 ? 'Strong content organization.' : 'Related items need clearer grouping.'}`,
    });
  }

  const score = weightedAverage(subSignals.map(s => ({ value: s.score, weight: s.weight })));

  return {
    criterion: 'visualHierarchy',
    label: 'Visual Hierarchy',
    score,
    subSignals,
    keySignal: 'If you cover everything except one section, you know what matters most within 2 seconds.',
  };
}
