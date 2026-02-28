import type { SubScore, PageMetrics } from '@picasso/shared';
import { clampScore } from '@picasso/shared';

export function scoreFrictionMinimization(metrics: PageMetrics): SubScore {
  let score = 8; // Start high, penalize friction points

  // Too many form fields across all forms
  const totalFields = metrics.conversion.forms.reduce((s, f) => s + f.inputCount, 0);
  if (totalFields > 10) score -= 2;
  else if (totalFields > 6) score -= 1;

  // Too many navigation items (proxy: lots of links)
  // Complex nav = higher cognitive load
  const navComplexity = metrics.dom.totalElements;
  if (navComplexity > 2000) score -= 1;
  if (navComplexity > 5000) score -= 1;

  // Third-party scripts (slow = friction)
  if (metrics.engagement.thirdPartyScriptEstimate > 10) score -= 2;
  else if (metrics.engagement.thirdPartyScriptEstimate > 5) score -= 1;

  // Heavy page (too many DOM elements)
  if (metrics.dom.totalElements > 3000) score -= 1;

  return {
    name: 'frictionMinimization',
    score: clampScore(score),
    explanation: `Page has ${metrics.dom.totalElements} DOM elements and ${metrics.engagement.thirdPartyScriptEstimate} third-party scripts. ${totalFields} total form fields. ${score >= 7 ? 'Low friction experience.' : 'Some friction points detected that may hinder conversions.'}`,
    evidence: {
      totalFormFields: totalFields,
      domElements: metrics.dom.totalElements,
      thirdPartyScripts: metrics.engagement.thirdPartyScriptEstimate,
    },
  };
}
