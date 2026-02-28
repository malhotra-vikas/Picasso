import { supabaseAdmin } from '../../config/supabase.js';

function getCurrentMonthYear(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export async function getUsage(userId: string) {
  const monthYear = getCurrentMonthYear();
  const { data } = await supabaseAdmin
    .from('usage')
    .select('evaluation_count')
    .eq('user_id', userId)
    .eq('month_year', monthYear)
    .single();

  return data?.evaluation_count ?? 0;
}

export async function incrementUsage(userId: string) {
  const monthYear = getCurrentMonthYear();

  // Upsert: insert or increment
  const { error } = await supabaseAdmin.rpc('increment_usage', {
    p_user_id: userId,
    p_month_year: monthYear,
  });

  // Fallback if RPC doesn't exist yet: manual upsert
  if (error) {
    const { data: existing } = await supabaseAdmin
      .from('usage')
      .select('id, evaluation_count')
      .eq('user_id', userId)
      .eq('month_year', monthYear)
      .single();

    if (existing) {
      await supabaseAdmin
        .from('usage')
        .update({ evaluation_count: existing.evaluation_count + 1 })
        .eq('id', existing.id);
    } else {
      await supabaseAdmin
        .from('usage')
        .insert({ user_id: userId, month_year: monthYear, evaluation_count: 1 });
    }
  }
}
