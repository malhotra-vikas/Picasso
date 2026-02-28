import type { ScoringModel, PageMetrics } from '@picasso/shared';
import { runEvaluation } from './scoring.service.js';
import { insertEvaluation } from '../db/queries/evaluations.queries.js';
import { incrementUsage } from '../db/queries/usage.queries.js';

export async function evaluate(
  userId: string,
  url: string,
  scoringModel: ScoringModel,
  metrics: PageMetrics,
  screenshotBase64: string
) {
  // Run the scoring engine
  const result = await runEvaluation(scoringModel, metrics, screenshotBase64);

  // Persist to database
  const evaluationId = await insertEvaluation(userId, result, metrics);
  result.id = evaluationId;

  // Increment usage counter
  await incrementUsage(userId);

  return result;
}
