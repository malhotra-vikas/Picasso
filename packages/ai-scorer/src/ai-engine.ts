import type {
  PageMetrics,
  AnchorScores,
  SubScore,
  DimensionScore,
  EvaluationResult,
  Dimension,
} from '@picasso/shared';
import {
  DESIGN_WEIGHTS,
  CONVERSION_WEIGHTS,
  ENGAGEMENT_WEIGHTS,
  weightedAverage,
  average,
} from '@picasso/shared';
import type { AIProvider } from './providers/provider.interface.js';
import { buildDesignPrompt } from './prompts/design.prompt.js';
import { buildConversionPrompt } from './prompts/conversion.prompt.js';
import { buildEngagementPrompt } from './prompts/engagement.prompt.js';
import { parseAIResponse } from './parsers/response-parser.js';
import type { AIDimensionResult } from './parsers/response-parser.js';

export class AIEngine {
  constructor(private provider: AIProvider) {}

  async evaluate(
    metrics: PageMetrics,
    screenshotBase64: string,
    anchorScores: AnchorScores
  ): Promise<EvaluationResult> {
    const startTime = Date.now();
    const domain = extractDomain(metrics.url);

    // Run all 3 dimension analyses in parallel
    const [designResult, conversionResult, engagementResult] = await Promise.all([
      this.scoreDimension('design', screenshotBase64, buildDesignPrompt(anchorScores, metrics), anchorScores.design),
      this.scoreDimension('conversion', screenshotBase64, buildConversionPrompt(anchorScores, metrics), anchorScores.conversion),
      this.scoreDimension('engagement', screenshotBase64, buildEngagementPrompt(anchorScores, metrics), anchorScores.engagement),
    ]);

    const design = this.buildDimensionScore('design', designResult, DESIGN_WEIGHTS);
    const conversion = this.buildDimensionScore('conversion', conversionResult, CONVERSION_WEIGHTS);
    const engagement = this.buildDimensionScore('engagement', engagementResult, ENGAGEMENT_WEIGHTS);

    const overall = average([design.score, conversion.score, engagement.score]);

    const strengths = [
      ...designResult.strengths,
      ...conversionResult.strengths,
      ...engagementResult.strengths,
    ].slice(0, 5);

    const improvements = [
      ...designResult.improvements,
      ...conversionResult.improvements,
      ...engagementResult.improvements,
    ].slice(0, 5);

    return {
      id: '',
      url: metrics.url,
      domain,
      scoringModel: 'ai_dom',
      overall,
      dimensions: { design, conversion, engagement },
      strengths,
      improvements,
      metadata: {
        processingTimeMs: Date.now() - startTime,
        aiProvider: this.provider.name,
        aiModel: '', // set from response
        viewportWidth: metrics.viewport.width,
        viewportHeight: metrics.viewport.height,
        timestamp: new Date().toISOString(),
      },
    };
  }

  private async scoreDimension(
    _dimension: string,
    screenshotBase64: string,
    prompt: string,
    anchors: Record<string, number>
  ): Promise<AIDimensionResult> {
    const response = await this.provider.analyze({ screenshotBase64, prompt });
    return parseAIResponse(response.content, anchors);
  }

  private buildDimensionScore(
    dimension: Dimension,
    result: AIDimensionResult,
    weights: Record<string, number>
  ): DimensionScore {
    const subScores: SubScore[] = Object.entries(result.subScores).map(([name, sub]) => ({
      name,
      score: sub.score,
      explanation: sub.justification,
    }));

    const weightEntries = Object.values(weights);
    const score = weightedAverage(
      subScores.map((s, i) => ({
        value: s.score,
        weight: weightEntries[i] ?? 0.2,
      }))
    );

    return {
      dimension,
      score,
      subScores,
      explanation: result.overallImpression,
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
