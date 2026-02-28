import type { AIProvider, AIAnalysisRequest, AIAnalysisResponse } from './provider.interface.js';

export class FailoverProvider implements AIProvider {
  name = 'failover';
  private primary: AIProvider;
  private fallback: AIProvider;

  constructor(primary: AIProvider, fallback: AIProvider) {
    this.primary = primary;
    this.fallback = fallback;
  }

  async analyze(request: AIAnalysisRequest): Promise<AIAnalysisResponse> {
    try {
      return await this.primary.analyze(request);
    } catch (primaryError) {
      console.warn(`Primary AI provider (${this.primary.name}) failed:`, primaryError);
      try {
        return await this.fallback.analyze(request);
      } catch (fallbackError) {
        console.error(`Both AI providers failed.`);
        throw new Error(
          `All AI providers unavailable. Primary: ${(primaryError as Error).message}. Fallback: ${(fallbackError as Error).message}`
        );
      }
    }
  }
}
