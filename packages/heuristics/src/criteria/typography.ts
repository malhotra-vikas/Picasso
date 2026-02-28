import type { SubSignalScore, CriterionScore } from '@picasso/shared';
import type { TypographyMetrics } from '@picasso/shared';
import { TYPOGRAPHY_SIGNALS, clampScore, weightedAverage } from '@picasso/shared';

export function scoreTypography(m: TypographyMetrics): CriterionScore {
  const subSignals: SubSignalScore[] = [];

  // 1. Modular Type Scale (20%)
  {
    let score = 5;
    if (m.hasModularScale) score = 9;
    else if (m.scaleRatios.length > 0) {
      // Check if ratios are close to common modular scales (1.125, 1.2, 1.25, 1.333, 1.414, 1.5)
      const idealRatios = [1.125, 1.2, 1.25, 1.333, 1.414, 1.5];
      const closeToIdeal = m.scaleRatios.filter(r =>
        idealRatios.some(ideal => Math.abs(r - ideal) < 0.1)
      ).length;
      const ratio = closeToIdeal / m.scaleRatios.length;
      score = ratio >= 0.8 ? 9 : ratio >= 0.5 ? 7 : 5;
    }
    subSignals.push({
      ...TYPOGRAPHY_SIGNALS[0], score: clampScore(score),
      explanation: `${m.hasModularScale ? 'Modular type scale detected.' : `${m.fontSizes.length} font sizes found.`} ${m.scaleRatios.length > 0 ? `Scale ratios: ${m.scaleRatios.map(r => r.toFixed(2)).join(', ')}.` : 'No clear scale ratio.'} ${score >= 8 ? 'Consistent, intentional scale.' : 'Font sizes appear arbitrary.'}`,
    });
  }

  // 2. Font Pairing Logic (15%)
  {
    const families = m.uniqueFontFamilies;
    let score = families <= 3 ? 9 : families <= 4 ? 7 : families <= 5 ? 5 : 3;
    // Check if fonts have clear roles
    const headingFonts = m.fontRoles.filter(f => f.usedInHeadings).length;
    const bodyFonts = m.fontRoles.filter(f => f.usedInBody).length;
    if (headingFonts >= 1 && bodyFonts >= 1 && headingFonts !== bodyFonts) score = Math.min(score + 1, 10);
    subSignals.push({
      ...TYPOGRAPHY_SIGNALS[1], score: clampScore(score),
      explanation: `${families} font families used. ${headingFonts > 0 ? 'Distinct heading font detected.' : 'No clear heading/body font separation.'} ${score >= 8 ? 'Clean font pairing.' : 'Too many fonts or unclear roles.'}`,
    });
  }

  // 3. Line-Height / Leading (20%)
  {
    let score = 5;
    // Body: ideal 1.4-1.6x
    if (m.bodyLineHeightRatio >= 1.4 && m.bodyLineHeightRatio <= 1.6) score += 3;
    else if (m.bodyLineHeightRatio >= 1.3 && m.bodyLineHeightRatio <= 1.8) score += 1;
    // Headings: ideal 1.1-1.3x
    if (m.headingLineHeightRatio >= 1.1 && m.headingLineHeightRatio <= 1.3) score += 2;
    else if (m.headingLineHeightRatio >= 1.0 && m.headingLineHeightRatio <= 1.5) score += 1;
    subSignals.push({
      ...TYPOGRAPHY_SIGNALS[2], score: clampScore(score),
      explanation: `Body line-height: ${m.bodyLineHeightRatio.toFixed(2)}x (ideal: 1.4-1.6x). Heading line-height: ${m.headingLineHeightRatio.toFixed(2)}x (ideal: 1.1-1.3x). ${score >= 8 ? 'Excellent reading rhythm.' : 'Line-height needs adjustment.'}`,
    });
  }

  // 4. Measure / Line Length (20%)
  {
    const chars = m.avgCharsPerLine;
    let score = 5;
    if (chars >= 45 && chars <= 75) score = 10;
    else if (chars >= 35 && chars <= 90) score = 7;
    else if (chars > 0) score = 4;
    subSignals.push({
      ...TYPOGRAPHY_SIGNALS[3], score: clampScore(score),
      explanation: `Average ${chars} characters per line (ideal: 45-75). ${score >= 8 ? 'Optimal line length.' : chars > 75 ? 'Lines too wide; reduce column width.' : 'Lines too narrow.'}`,
    });
  }

  // 5. Kerning & Tracking (10%)
  {
    let score = m.headingsHaveTracking ? 8 : 5;
    subSignals.push({
      ...TYPOGRAPHY_SIGNALS[4], score: clampScore(score),
      explanation: `${m.headingsHaveTracking ? 'Headings have adjusted letter-spacing.' : 'No custom letter-spacing on headings.'} ${score >= 8 ? 'Refined tracking.' : 'Consider adding letter-spacing to headlines.'}`,
    });
  }

  // 6. Responsive Type Scaling (15%)
  {
    let score = 5;
    if (m.usesFluidType) score = 10;
    else if (m.responsiveTypeSizeSteps >= 3) score = 8;
    else if (m.responsiveTypeSizeSteps >= 1) score = 6;
    subSignals.push({
      ...TYPOGRAPHY_SIGNALS[5], score: clampScore(score),
      explanation: `${m.usesFluidType ? 'Uses fluid typography (clamp/vw).' : `${m.responsiveTypeSizeSteps} responsive size breakpoints.`} ${score >= 8 ? 'Smooth type scaling.' : 'Type scaling across breakpoints needs work.'}`,
    });
  }

  const score = weightedAverage(subSignals.map(s => ({ value: s.score, weight: s.weight })));

  return {
    criterion: 'typography',
    label: 'Typography',
    score,
    subSignals,
    keySignal: 'The text feels effortless to read without the user consciously knowing why.',
  };
}
