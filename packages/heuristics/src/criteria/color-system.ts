import type { SubSignalScore, CriterionScore } from '@picasso/shared';
import type { ColorMetrics } from '@picasso/shared';
import { COLOR_SYSTEM_SIGNALS, clampScore, weightedAverage } from '@picasso/shared';

export function scoreColorSystem(m: ColorMetrics): CriterionScore {
  const subSignals: SubSignalScore[] = [];

  // 1. Defined Palette Structure (20%)
  {
    let score = 5;
    if (m.hasStructuredPalette) score += 3;
    if (m.rogueColorCount <= 2) score += 2;
    else if (m.rogueColorCount <= 5) score += 1;
    if (m.totalUniqueColors <= 12) score = Math.min(score + 1, 10);
    subSignals.push({
      ...COLOR_SYSTEM_SIGNALS[0], score: clampScore(score),
      explanation: `${m.totalUniqueColors} unique colors. ${m.rogueColorCount} outside main palette. ${m.hasStructuredPalette ? 'Structured palette detected.' : 'No clear palette structure.'} ${score >= 8 ? 'Well-defined color system.' : 'Too many unstructured colors.'}`,
    });
  }

  // 2. WCAG Contrast Compliance (25%)
  {
    let score = 5;
    if (m.wcagAAPassRate >= 0.95) score = 10;
    else if (m.wcagAAPassRate >= 0.85) score = 8;
    else if (m.wcagAAPassRate >= 0.7) score = 7;
    else if (m.wcagAAPassRate >= 0.5) score = 5;
    else score = 3;
    const aaaCount = m.contrastRatios.filter(c => c.passes_AAA).length;
    subSignals.push({
      ...COLOR_SYSTEM_SIGNALS[1], score: clampScore(score),
      explanation: `${Math.round(m.wcagAAPassRate * 100)}% of text passes WCAG AA. ${aaaCount}/${m.contrastRatios.length} pass AAA. ${score >= 8 ? 'Strong contrast compliance.' : 'Several contrast failures detected.'}`,
    });
  }

  // 3. Color as Hierarchy Tool (20%)
  {
    let score = m.colorUsedForHierarchy ? 8 : 4;
    // If CTAs/buttons have a distinct accent color, that's hierarchy
    if (m.hasStructuredPalette) score = Math.min(score + 1, 10);
    subSignals.push({
      ...COLOR_SYSTEM_SIGNALS[2], score: clampScore(score),
      explanation: `${m.colorUsedForHierarchy ? 'Color encodes meaning and hierarchy.' : 'Color appears mostly decorative.'} ${score >= 8 ? 'Color clearly guides attention.' : 'Consider using color to signal importance.'}`,
    });
  }

  // 4. Emotional Coherence (15%) — hard to measure algorithmically, baseline score
  {
    // Proxy: cohesive palette (few rogues) and consistent warm/cool tone
    let score = m.rogueColorCount <= 2 && m.hasStructuredPalette ? 7 : 5;
    subSignals.push({
      ...COLOR_SYSTEM_SIGNALS[3], score: clampScore(score),
      explanation: `Palette coherence based on ${m.rogueColorCount} off-palette colors. ${score >= 7 ? 'Colors feel cohesive.' : 'Palette lacks emotional consistency.'} (AI scoring recommended for deeper analysis)`,
    });
  }

  // 5. Dark/Light Mode Handling (10%)
  {
    let score = m.hasDarkMode ? 8 : 5;
    subSignals.push({
      ...COLOR_SYSTEM_SIGNALS[4], score: clampScore(score),
      explanation: `${m.hasDarkMode ? 'Dark mode styles detected.' : 'No dark mode support found.'} ${score >= 8 ? 'Alternate mode handled.' : 'Consider adding dark mode support.'}`,
    });
  }

  // 6. Semantic Color Tokens (10%)
  {
    let score = 4;
    if (m.totalCSSCustomProperties > 0) {
      const semanticRatio = m.semanticTokenCount / m.totalCSSCustomProperties;
      if (semanticRatio >= 0.5) score = 9;
      else if (semanticRatio >= 0.2) score = 7;
      else score = 5;
    }
    subSignals.push({
      ...COLOR_SYSTEM_SIGNALS[5], score: clampScore(score),
      explanation: `${m.semanticTokenCount} semantic color tokens out of ${m.totalCSSCustomProperties} CSS custom properties. ${score >= 8 ? 'Well-organized design tokens.' : 'Colors not organized as semantic tokens.'}`,
    });
  }

  const score = weightedAverage(subSignals.map(s => ({ value: s.score, weight: s.weight })));

  return {
    criterion: 'colorSystem',
    label: 'Color System',
    score,
    subSignals,
    keySignal: 'You could extract 5-6 swatches and immediately recognize the brand.',
  };
}
