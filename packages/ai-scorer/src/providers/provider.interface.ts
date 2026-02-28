export interface AIAnalysisRequest {
  screenshotBase64: string;
  prompt: string;
}

export interface AIAnalysisResponse {
  content: string;
  provider: string;
  model: string;
}

export interface AIProvider {
  name: string;
  analyze(request: AIAnalysisRequest): Promise<AIAnalysisResponse>;
}
