import type { PageMetrics, EvaluationResult, ScoringModel } from '@picasso/shared';
import { HeuristicEngine } from '@picasso/heuristics';
import { AIEngine, AnthropicProvider, OpenAIProvider, FailoverProvider } from '@picasso/ai-scorer';
import { primaryProvider, fallbackProvider } from '../config/ai-providers.js';

const heuristicEngine = new HeuristicEngine();

function createAIEngine(): AIEngine {
  const primary = primaryProvider.provider === 'anthropic'
    ? new AnthropicProvider(primaryProvider.apiKey, primaryProvider.model)
    : new OpenAIProvider(primaryProvider.apiKey, primaryProvider.model);

  const fallback = fallbackProvider.provider === 'anthropic'
    ? new AnthropicProvider(fallbackProvider.apiKey, fallbackProvider.model)
    : new OpenAIProvider(fallbackProvider.apiKey, fallbackProvider.model);

  const provider = new FailoverProvider(primary, fallback);
  return new AIEngine(provider);
}

export async function runEvaluation(
  scoringModel: ScoringModel,
  metrics: PageMetrics,
  screenshotBase64: string
): Promise<EvaluationResult> {
  if (scoringModel === 'heuristic') {
    return heuristicEngine.evaluate(metrics);
  }

  // AI + DOM: run heuristics first for anchor scores, then AI
  const anchorScores = heuristicEngine.getAnchorScores(metrics);
  const aiEngine = createAIEngine();
  return aiEngine.evaluate(metrics, screenshotBase64, anchorScores);
}
