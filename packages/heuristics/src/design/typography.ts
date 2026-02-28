import type { SubScore, TypographyMetrics } from '@picasso/shared';
import { clampScore, weightedAverage } from '@picasso/shared';
import { lookupDescending } from '../utils/scoring-helpers.js';

// Fewer font families = better consistency
const FONT_FAMILY_TABLE: [number, number][] = [
  [1, 10],
  [2, 9],
  [3, 8],
  [4, 6],
  [5, 4],
  [6, 3],
];

export function scoreTypography(metrics: TypographyMetrics): SubScore {
  const fontFamilyScore = lookupDescending(FONT_FAMILY_TABLE, metrics.uniqueFontFamilies);

  const hierarchyScore = scoreHeadingHierarchy(metrics.headingSizes);

  const sizeVarianceScore = scoreFontSizeVariance(metrics.fontSizeDistribution);

  const score = weightedAverage([
    { value: fontFamilyScore, weight: 0.3 },
    { value: hierarchyScore, weight: 0.4 },
    { value: sizeVarianceScore, weight: 0.3 },
  ]);

  return {
    name: 'typography',
    score,
    explanation: `${metrics.uniqueFontFamilies} font families detected. ${hierarchyScore >= 7 ? 'Good heading hierarchy.' : 'Heading hierarchy needs improvement.'} ${sizeVarianceScore >= 7 ? 'Font sizes are well-structured.' : 'Font size variation could be more intentional.'}`,
    evidence: {
      fontFamilyCount: metrics.uniqueFontFamilies,
      headingLevelsUsed: metrics.headingLevelsUsed,
      avgFontSize: metrics.avgFontSizePx,
    },
  };
}

function scoreHeadingHierarchy(headingSizes: { tag: string; avgPx: number }[]): number {
  if (headingSizes.length === 0) return 3;
  if (headingSizes.length === 1) return 6;

  // Check that heading sizes decrease properly (h1 > h2 > h3 etc.)
  let properOrder = 0;
  for (let i = 0; i < headingSizes.length - 1; i++) {
    if (headingSizes[i].avgPx > headingSizes[i + 1].avgPx) {
      properOrder++;
    }
  }

  const ratio = properOrder / (headingSizes.length - 1);
  return clampScore(Math.round(ratio * 6 + 4)); // 4-10 range
}

function scoreFontSizeVariance(distribution: number[]): number {
  if (distribution.length === 0) return 5;

  const uniqueSizes = new Set(distribution.map((s) => Math.round(s)));
  // Good: 3-8 distinct sizes. Too few = flat. Too many = chaotic.
  if (uniqueSizes.size >= 3 && uniqueSizes.size <= 8) return 9;
  if (uniqueSizes.size >= 2 && uniqueSizes.size <= 10) return 7;
  if (uniqueSizes.size === 1) return 4;
  return 5; // too many sizes
}
