import { supabase } from './supabase-client.js';

export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function getAccessToken(): Promise<string | null> {
  const session = await getSession();
  if (!session) return null;

  // Store for the API client
  await chrome.storage.local.set({ auth_token: session.access_token });
  return session.access_token;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  await chrome.storage.local.set({ auth_token: data.session.access_token });
  return data;
}

export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  if (data.session) {
    await chrome.storage.local.set({ auth_token: data.session.access_token });
  }
  return data;
}

export async function signOut() {
  await supabase.auth.signOut();
  await chrome.storage.local.remove('auth_token');
}
