import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

/** Admin client for server-side operations (bypasses RLS) */
export const supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_KEY);

/** Anon client for validating user JWTs */
export const supabaseAnon = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY);
