import type {
  PageMetrics,
  AnchorScores,
  CriterionScore,
  SubSignalScore,
  EvaluationResult,
  Criterion,
} from '@picasso/shared';
import {
  CRITERIA,
  CRITERION_LABELS,
  CRITERION_SIGNALS,
  average,
  getScoreRating,
} from '@picasso/shared';
import type { AIProvider } from './providers/provider.interface.js';
import { buildCriterionPrompt } from './prompts/criterion.prompt.js';
import { parseAIResponse } from './parsers/response-parser.js';

export class AIEngine {
  constructor(private provider: AIProvider) {}

  async evaluate(
    metrics: PageMetrics,
    screenshotBase64: string,
    anchorScores: AnchorScores
  ): Promise<EvaluationResult> {
    const startTime = Date.now();
    const domain = extractDomain(metrics.url);

    // Score all 10 criteria in parallel (batched in groups of 3 to avoid rate limits)
    const criteriaScores: CriterionScore[] = [];

    for (let i = 0; i < CRITERIA.length; i += 3) {
      const batch = CRITERIA.slice(i, i + 3);
      const results = await Promise.all(
        batch.map(criterion =>
          this.scoreCriterion(criterion, screenshotBase64, metrics, anchorScores[criterion] ?? {})
        )
      );
      criteriaScores.push(...results);
    }

    const criteriaRecord = Object.fromEntries(
      criteriaScores.map(c => [c.criterion, c])
    ) as Record<Criterion, CriterionScore>;

    const finalScore = average(criteriaScores.map(c => c.score));
    const rating = getScoreRating(finalScore);

    const allSubSignals = criteriaScores.flatMap(c => c.subSignals);

    const topStrengths = allSubSignals
      .filter(s => s.score >= 8)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(s => `${s.label}: ${s.explanation}`);

    const topImprovements = allSubSignals
      .filter(s => s.score <= 5)
      .sort((a, b) => a.score - b.score)
      .slice(0, 3)
      .map(s => `${s.label}: ${s.explanation}`);

    const strongCount = criteriaScores.filter(c => c.score >= 8).length;
    const weakCount = criteriaScores.filter(c => c.score < 6).length;
    const verdict = `${rating} — ${strongCount} criteria excel${weakCount > 0 ? `, ${weakCount} need work` : ''}. Final: ${finalScore.toFixed(1)}/10.`;

    return {
      id: '',
      url: metrics.url,
      domain,
      scoringModel: 'ai_dom',
      finalScore,
      rating,
      criteria: criteriaRecord,
      topStrengths,
      topImprovements,
      verdict,
      metadata: {
        processingTimeMs: Date.now() - startTime,
        aiProvider: this.provider.name,
        aiModel: '',
        viewportWidth: metrics.viewport.width,
        viewportHeight: metrics.viewport.height,
        timestamp: new Date().toISOString(),
      },
    };
  }

  private async scoreCriterion(
    criterion: Criterion,
    screenshotBase64: string,
    metrics: PageMetrics,
    anchors: Record<string, number>
  ): Promise<CriterionScore> {
    const prompt = buildCriterionPrompt(criterion, anchors, metrics);
    const response = await this.provider.analyze({ screenshotBase64, prompt });
    const parsed = parseAIResponse(response.content, anchors);

    const signals = CRITERION_SIGNALS[criterion];
    const subSignals: SubSignalScore[] = signals.map(signal => {
      const aiSub = parsed.subScores[signal.key];
      return {
        key: signal.key,
        label: signal.label,
        score: aiSub?.score ?? anchors[signal.key] ?? 5,
        weight: signal.weight,
        explanation: aiSub?.justification ?? 'No AI assessment available.',
      };
    });

    const score = subSignals.reduce((sum, s) => sum + s.score * s.weight, 0);

    return {
      criterion,
      label: CRITERION_LABELS[criterion],
      score,
      subSignals,
      keySignal: parsed.overallImpression || signals[0]?.benchmark || '',
    };
  }
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
