import OpenAI from 'openai';
import type { AIProvider, AIAnalysisRequest, AIAnalysisResponse } from './provider.interface.js';

export class OpenAIProvider implements AIProvider {
  name = 'openai';
  private client: OpenAI;
  private model: string;

  constructor(apiKey: string, model: string) {
    this.client = new OpenAI({ apiKey });
    this.model = model;
  }

  async analyze(request: AIAnalysisRequest): Promise<AIAnalysisResponse> {
    const response = await this.client.chat.completions.create({
      model: this.model,
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: {
                url: `data:image/png;base64,${request.screenshotBase64}`,
                detail: 'high',
              },
            },
            {
              type: 'text',
              text: request.prompt,
            },
          ],
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    return {
      content,
      provider: this.name,
      model: this.model,
    };
  }
}
