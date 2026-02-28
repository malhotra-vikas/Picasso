import { env } from './env.js';

export interface AIProviderConfig {
  provider: 'anthropic' | 'openai';
  model: string;
  apiKey: string;
}

export const primaryProvider: AIProviderConfig = {
  provider: env.AI_PRIMARY_PROVIDER,
  model: env.AI_PRIMARY_MODEL,
  apiKey: env.AI_PRIMARY_API_KEY,
};

export const fallbackProvider: AIProviderConfig = {
  provider: env.AI_FALLBACK_PROVIDER,
  model: env.AI_FALLBACK_MODEL,
  apiKey: env.AI_FALLBACK_API_KEY,
};
