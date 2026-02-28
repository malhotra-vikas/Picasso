import type { SubSignalScore, CriterionScore } from '@picasso/shared';
import type { SpacingMetrics } from '@picasso/shared';
import { SPACING_LAYOUT_SIGNALS, clampScore, weightedAverage } from '@picasso/shared';

export function scoreSpacingLayout(m: SpacingMetrics): CriterionScore {
  const subSignals: SubSignalScore[] = [];

  // 1. Spacing Scale System (25%)
  {
    let score = 5;
    if (m.usesConsistentBaseUnit && m.baseUnitAdherence >= 0.8) score = 10;
    else if (m.usesConsistentBaseUnit && m.baseUnitAdherence >= 0.6) score = 8;
    else if (m.baseUnitAdherence >= 0.4) score = 6;
    subSignals.push({
      ...SPACING_LAYOUT_SIGNALS[0], score: clampScore(score),
      explanation: `${m.usesConsistentBaseUnit ? `Uses ${m.detectedBaseUnit}px base unit.` : 'No consistent base unit.'} ${Math.round(m.baseUnitAdherence * 100)}% of spacing values on grid. ${score >= 8 ? 'Clean spacing scale.' : 'Arbitrary spacing values detected.'}`,
    });
  }

  // 2. Section Breathing Room (20%)
  {
    let score = 5;
    // Ideal section gap: 48-120px for desktop
    if (m.avgSectionGap >= 48 && m.avgSectionGap <= 120) score = 9;
    else if (m.avgSectionGap >= 32 && m.avgSectionGap <= 160) score = 7;
    else if (m.avgSectionGap < 24) score = 4;
    else score = 5;
    subSignals.push({
      ...SPACING_LAYOUT_SIGNALS[1], score: clampScore(score),
      explanation: `Average ${Math.round(m.avgSectionGap)}px between sections. ${score >= 8 ? 'Generous, comfortable spacing.' : m.avgSectionGap < 32 ? 'Sections feel cramped.' : 'Section spacing could be more intentional.'}`,
    });
  }

  // 3. Grid Coherence (20%)
  {
    let score = 4;
    if (m.hasGrid) {
      score = m.gridColumnCount >= 12 ? 10 : m.gridColumnCount >= 6 ? 8 : 7;
    } else if (m.hasFlex) {
      score = 6;
    }
    subSignals.push({
      ...SPACING_LAYOUT_SIGNALS[2], score: clampScore(score),
      explanation: `${m.hasGrid ? `CSS Grid detected (${m.gridColumnCount}-col).` : m.hasFlex ? 'Flexbox layout detected.' : 'No clear grid system.'} ${score >= 8 ? 'Strong grid foundation.' : 'Layout lacks grid coherence.'}`,
    });
  }

  // 4. Component Internal Padding (15%)
  {
    let score = m.componentPaddingConsistency >= 0.8 ? 9
      : m.componentPaddingConsistency >= 0.6 ? 7
      : m.componentPaddingConsistency >= 0.4 ? 5 : 3;
    subSignals.push({
      ...SPACING_LAYOUT_SIGNALS[3], score: clampScore(score),
      explanation: `Component padding consistency: ${Math.round(m.componentPaddingConsistency * 100)}%. ${score >= 8 ? 'Uniform internal spacing.' : 'Component padding varies inconsistently.'}`,
    });
  }

  // 5. Alignment Precision (10%)
  {
    // Lower variance = better alignment
    let score = m.alignmentVariance <= 2 ? 10
      : m.alignmentVariance <= 5 ? 8
      : m.alignmentVariance <= 10 ? 6
      : m.alignmentVariance <= 20 ? 4 : 2;
    subSignals.push({
      ...SPACING_LAYOUT_SIGNALS[4], score: clampScore(score),
      explanation: `Alignment variance: ${m.alignmentVariance.toFixed(1)}px. ${score >= 8 ? 'Precise alignment.' : 'Elements not snapping to grid cleanly.'}`,
    });
  }

  // 6. Responsive Spacing Adaptation (10%)
  {
    let score = m.usesResponsiveSpacing ? 8 : 5;
    subSignals.push({
      ...SPACING_LAYOUT_SIGNALS[5], score: clampScore(score),
      explanation: `${m.usesResponsiveSpacing ? 'Responsive spacing units detected (rem/vw/%).' : 'Spacing uses fixed pixel values.'} ${score >= 8 ? 'Spacing adapts to screen size.' : 'Consider responsive spacing units.'}`,
    });
  }

  const score = weightedAverage(subSignals.map(s => ({ value: s.score, weight: s.weight })));

  return {
    criterion: 'spacingLayout',
    label: 'Spacing & Layout',
    score,
    subSignals,
    keySignal: 'Nothing feels cramped, and no whitespace feels purposeless.',
  };
}
