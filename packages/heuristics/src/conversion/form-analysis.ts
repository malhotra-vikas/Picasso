import type { SubScore, ConversionMetrics } from '@picasso/shared';
import { clampScore } from '@picasso/shared';

export function scoreFormDesign(metrics: ConversionMetrics): SubScore {
  const forms = metrics.forms;

  // No forms: neutral score (not all pages need forms)
  if (forms.length === 0) {
    return {
      name: 'formDesign',
      score: 6,
      explanation: 'No forms detected on this page. Not all pages require forms.',
      evidence: { formCount: 0 },
    };
  }

  let totalScore = 0;

  for (const form of forms) {
    let formScore = 5;

    // Good: has labels
    if (form.hasLabels) formScore += 2;

    // Good: has submit button
    if (form.hasSubmit) formScore += 1;

    // Field count: 1-5 is ideal, penalize long forms
    if (form.inputCount >= 1 && form.inputCount <= 3) formScore += 2;
    else if (form.inputCount >= 4 && form.inputCount <= 5) formScore += 1;
    else if (form.inputCount > 8) formScore -= 2;

    totalScore += clampScore(formScore);
  }

  const score = clampScore(Math.round(totalScore / forms.length));

  return {
    name: 'formDesign',
    score,
    explanation: `${forms.length} form${forms.length !== 1 ? 's' : ''} found. ${forms.filter((f) => f.hasLabels).length} with labels. Average ${Math.round(forms.reduce((s, f) => s + f.inputCount, 0) / forms.length)} fields per form.`,
    evidence: {
      formCount: forms.length,
      avgFields: Math.round(forms.reduce((s, f) => s + f.inputCount, 0) / forms.length),
    },
  };
}
