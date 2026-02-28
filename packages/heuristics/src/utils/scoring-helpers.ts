import { clampScore } from '@picasso/shared';

/** Lookup a score from a descending threshold table: [[maxValue, score], ...] */
export function lookupDescending(table: [number, number][], value: number): number {
  for (const [threshold, score] of table) {
    if (value <= threshold) return score;
  }
  return table[table.length - 1][1];
}

/** Lookup a score from an ascending threshold table: [[minValue, score], ...] */
export function lookupAscending(table: [number, number][], value: number): number {
  for (let i = table.length - 1; i >= 0; i--) {
    if (value >= table[i][0]) return table[i][1];
  }
  return table[0][1];
}

/** Score based on a ratio (0-1) mapped to a 1-10 scale */
export function ratioScore(ratio: number): number {
  return clampScore(Math.round(ratio * 9 + 1));
}

/** Boolean score: returns highScore if true, lowScore if false */
export function boolScore(value: boolean, highScore = 8, lowScore = 4): number {
  return value ? highScore : lowScore;
}
