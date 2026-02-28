import type { SubScore, ColorMetrics } from '@picasso/shared';
import { clampScore, weightedAverage } from '@picasso/shared';
import { lookupDescending } from '../utils/scoring-helpers.js';

// Fewer unique text colors = more consistent
const TEXT_COLOR_TABLE: [number, number][] = [
  [3, 10],
  [5, 9],
  [8, 7],
  [12, 5],
  [20, 3],
];

const BG_COLOR_TABLE: [number, number][] = [
  [2, 10],
  [4, 9],
  [6, 7],
  [10, 5],
  [15, 3],
];

export function scoreColorHarmony(metrics: ColorMetrics): SubScore {
  const textColorScore = lookupDescending(TEXT_COLOR_TABLE, metrics.uniqueTextColors);
  const bgColorScore = lookupDescending(BG_COLOR_TABLE, metrics.uniqueBgColors);
  const contrastScore = estimateContrastScore(metrics);

  const score = weightedAverage([
    { value: textColorScore, weight: 0.3 },
    { value: bgColorScore, weight: 0.3 },
    { value: contrastScore, weight: 0.4 },
  ]);

  return {
    name: 'colorHarmony',
    score,
    explanation: `${metrics.uniqueTextColors} text colors and ${metrics.uniqueBgColors} background colors. ${score >= 7 ? 'Color palette is well-constrained.' : 'Consider reducing color variety for better harmony.'}`,
    evidence: {
      uniqueTextColors: metrics.uniqueTextColors,
      uniqueBgColors: metrics.uniqueBgColors,
      paletteSize: metrics.primaryPalette.length,
    },
  };
}

function estimateContrastScore(metrics: ColorMetrics): number {
  // Simple heuristic: if the dominant text and bg colors are very different, good contrast
  if (metrics.topTextColors.length === 0 || metrics.topBgColors.length === 0) return 5;

  // Check if dominant text color is dark and dominant bg is light (or vice versa)
  const topText = metrics.topTextColors[0].color;
  const topBg = metrics.topBgColors[0].color;

  const textLum = estimateLuminance(topText);
  const bgLum = estimateLuminance(topBg);

  if (textLum === null || bgLum === null) return 6;

  const ratio = (Math.max(textLum, bgLum) + 0.05) / (Math.min(textLum, bgLum) + 0.05);

  // WCAG AA requires 4.5:1 for normal text
  if (ratio >= 7) return 10;
  if (ratio >= 4.5) return 8;
  if (ratio >= 3) return 5;
  return 3;
}

function estimateLuminance(cssColor: string): number | null {
  const match = cssColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) return null;

  const [r, g, b] = [parseInt(match[1]), parseInt(match[2]), parseInt(match[3])].map((c) => {
    const sRGB = c / 255;
    return sRGB <= 0.03928 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
