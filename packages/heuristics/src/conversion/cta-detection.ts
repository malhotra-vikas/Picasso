import type { SubScore, ConversionMetrics } from '@picasso/shared';
import { clampScore } from '@picasso/shared';

export function scoreCTAPresence(metrics: ConversionMetrics): SubScore {
  const ctas = metrics.ctaButtons;
  const total = ctas.length;
  const aboveFold = ctas.filter((c) => c.aboveFold).length;
  const prominent = ctas.filter((c) => c.prominent).length;

  let score = 3; // baseline

  // Has at least one CTA
  if (total >= 1) score += 2;
  // Has CTA above the fold
  if (aboveFold >= 1) score += 2;
  // Has a prominent CTA
  if (prominent >= 1) score += 2;
  // Multiple CTAs but not excessive
  if (total >= 2 && total <= 5) score += 1;

  // Penalize CTA overload
  if (total > 10) score -= 2;

  return {
    name: 'ctaPresence',
    score: clampScore(score),
    explanation: `${total} CTA${total !== 1 ? 's' : ''} found. ${aboveFold} above the fold. ${prominent} visually prominent. ${total === 0 ? 'No clear call-to-action detected.' : total > 10 ? 'Too many CTAs may cause decision fatigue.' : 'Good CTA presence.'}`,
    evidence: { total, aboveFold, prominent },
  };
}
