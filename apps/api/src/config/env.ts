import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('8787'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CORS_ORIGINS: z.string().default('http://localhost:5173'),

  // Supabase
  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_KEY: z.string().min(1),

  // Stripe
  STRIPE_SECRET_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().min(1),
  STRIPE_PRICE_PRO_MONTHLY: z.string().min(1),
  STRIPE_PRICE_PRO_YEARLY: z.string().min(1),
  STRIPE_PRICE_BIZ_MONTHLY: z.string().min(1),
  STRIPE_PRICE_BIZ_YEARLY: z.string().min(1),

  // AI Providers
  AI_PRIMARY_PROVIDER: z.enum(['anthropic', 'openai']).default('anthropic'),
  AI_PRIMARY_MODEL: z.string().default('claude-sonnet-4-20250514'),
  AI_PRIMARY_API_KEY: z.string().min(1),
  AI_FALLBACK_PROVIDER: z.enum(['anthropic', 'openai']).default('openai'),
  AI_FALLBACK_MODEL: z.string().default('gpt-4o'),
  AI_FALLBACK_API_KEY: z.string().min(1),
});

function loadEnv() {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error('Invalid environment variables:');
    console.error(result.error.format());
    process.exit(1);
  }
  return result.data;
}

export const env = loadEnv();
export type Env = z.infer<typeof envSchema>;
