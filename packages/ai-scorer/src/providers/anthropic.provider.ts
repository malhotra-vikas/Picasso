import Anthropic from '@anthropic-ai/sdk';
import type { AIProvider, AIAnalysisRequest, AIAnalysisResponse } from './provider.interface.js';

export class AnthropicProvider implements AIProvider {
  name = 'anthropic';
  private client: Anthropic;
  private model: string;

  constructor(apiKey: string, model: string) {
    this.client = new Anthropic({ apiKey });
    this.model = model;
  }

  async analyze(request: AIAnalysisRequest): Promise<AIAnalysisResponse> {
    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: 'image/png',
                data: request.screenshotBase64,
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

    const textBlock = response.content.find((b) => b.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      throw new Error('No text response from Anthropic');
    }

    return {
      content: textBlock.text,
      provider: this.name,
      model: this.model,
    };
  }
}
