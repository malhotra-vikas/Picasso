import type { SubScore, ConversionMetrics } from '@picasso/shared';
import { clampScore } from '@picasso/shared';

export function scoreTrustSignals(metrics: ConversionMetrics): SubScore {
  const signals = metrics.trustSignals;
  const signalTypes = signals.length;
  const totalCount = signals.reduce((sum, s) => sum + s.count, 0);

  let score = 3; // baseline

  // More types of trust signals = better
  if (signalTypes >= 1) score += 2;
  if (signalTypes >= 2) score += 1;
  if (signalTypes >= 3) score += 2;
  if (signalTypes >= 4) score += 1;

  // Has testimonials specifically
  if (signals.some((s) => s.type === 'testimonials')) score += 1;

  return {
    name: 'trustSignals',
    score: clampScore(score),
    explanation: `${signalTypes} type${signalTypes !== 1 ? 's' : ''} of trust signals found (${signals.map((s) => s.type).join(', ') || 'none'}). ${signalTypes === 0 ? 'Adding social proof could improve conversions.' : 'Good presence of trust indicators.'}`,
    evidence: {
      signalTypes,
      totalSignals: totalCount,
      types: signals.map((s) => s.type),
    },
  };
}
