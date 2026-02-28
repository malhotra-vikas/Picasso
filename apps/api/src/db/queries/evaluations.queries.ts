import { supabaseAdmin } from '../../config/supabase.js';
import type { EvaluationResult, PageMetrics } from '@picasso/shared';

export async function insertEvaluation(userId: string, result: EvaluationResult, metrics: PageMetrics) {
  const { data, error } = await supabaseAdmin
    .from('evaluations')
    .insert({
      user_id: userId,
      url: result.url,
      domain: result.domain,
      scoring_model: result.scoringModel,
      final_score: result.finalScore,
      rating: result.rating,
      criteria: result.criteria,
      page_metrics: metrics,
      top_strengths: result.topStrengths,
      top_improvements: result.topImprovements,
      verdict: result.verdict,
      viewport_width: result.metadata.viewportWidth,
      viewport_height: result.metadata.viewportHeight,
      ai_provider: result.metadata.aiProvider,
      ai_model: result.metadata.aiModel,
      processing_time_ms: result.metadata.processingTimeMs,
    })
    .select('id')
    .single();

  if (error) throw error;
  return data.id as string;
}

export async function getEvaluationById(userId: string, evaluationId: string) {
  const { data, error } = await supabaseAdmin
    .from('evaluations')
    .select('*')
    .eq('id', evaluationId)
    .eq('user_id', userId)
    .single();

  if (error) throw error;
  return data;
}

export async function listEvaluations(userId: string, page: number, pageSize: number) {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await supabaseAdmin
    .from('evaluations')
    .select('id, url, domain, scoring_model, final_score, rating, verdict, created_at', { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) throw error;
  return { data: data ?? [], total: count ?? 0 };
}
