import { SCORE_MIN, SCORE_MAX } from '../constants/scoring.constants.js';

/** Clamp a score between SCORE_MIN and SCORE_MAX */
export function clampScore(score: number): number {
  return Math.round(Math.max(SCORE_MIN, Math.min(SCORE_MAX, score)) * 10) / 10;
}

/** Weighted average of sub-scores */
export function weightedAverage(
  items: { value: number; weight: number }[]
): number {
  const totalWeight = items.reduce((sum, i) => sum + i.weight, 0);
  const weighted = items.reduce((sum, i) => sum + i.value * i.weight, 0);
  return clampScore(weighted / totalWeight);
}

/** Simple average */
export function average(values: number[]): number {
  if (values.length === 0) return SCORE_MIN;
  const sum = values.reduce((a, b) => a + b, 0);
  return clampScore(sum / values.length);
}

/** Lookup score from a threshold table. Table is [metricValue, score] sorted ascending by metricValue. */
export function lookupScore(
  table: [number, number][],
  value: number
): number {
  for (let i = table.length - 1; i >= 0; i--) {
    if (value <= table[i][0]) {
      return table[i][1];
    }
  }
  return table[table.length - 1][1];
}
