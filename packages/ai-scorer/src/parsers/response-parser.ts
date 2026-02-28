import { AI_ANCHOR_MAX_DEVIATION, clampScore } from '@picasso/shared';

export interface AIDimensionResult {
  subScores: Record<string, { score: number; justification: string }>;
  overallImpression: string;
  strengths: string[];
  improvements: string[];
}

/** Parse and validate AI response JSON, clamping scores to anchor bounds */
export function parseAIResponse(
  rawContent: string,
  anchorScores: Record<string, number>
): AIDimensionResult {
  // Strip markdown code fences if present
  let cleaned = rawContent.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }

  let parsed: AIDimensionResult;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(`Failed to parse AI response as JSON: ${cleaned.substring(0, 200)}`);
  }

  if (!parsed.subScores || typeof parsed.subScores !== 'object') {
    throw new Error('AI response missing subScores object');
  }

  // Clamp each sub-score to be within ±MAX_DEVIATION of anchor
  for (const [name, sub] of Object.entries(parsed.subScores)) {
    const anchor = anchorScores[name];
    if (anchor !== undefined) {
      const min = anchor - AI_ANCHOR_MAX_DEVIATION;
      const max = anchor + AI_ANCHOR_MAX_DEVIATION;
      sub.score = clampScore(Math.max(min, Math.min(max, sub.score)));
    } else {
      sub.score = clampScore(sub.score);
    }
  }

  return {
    subScores: parsed.subScores,
    overallImpression: parsed.overallImpression ?? '',
    strengths: parsed.strengths ?? [],
    improvements: parsed.improvements ?? [],
  };
}
