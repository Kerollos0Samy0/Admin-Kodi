import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL?.trim();
const supabaseKey = (
  import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env?.VITE_SUPABASE_ANON_KEY
)?.trim();

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseKey) &&
  !supabaseUrl.includes('YOUR_PROJECT_ID') &&
  !supabaseKey.includes('YOUR_SUPABASE');

export const supabase = isSupabaseConfigured ? createClient(supabaseUrl, supabaseKey) : null;

export async function verifyAdminMembership(userId) {
  if (!supabase || !userId) return false;
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();
  return !error && Boolean(data?.user_id);
}

export async function createArtworkSignedUrl(path) {
  if (!supabase || !path) return '';
  const { data, error } = await supabase.storage.from('onepiece-artworks').createSignedUrl(path, 600);
  if (error || !data?.signedUrl) return '';
  return data.signedUrl;
}

export async function deleteArtworkFromStorage(path) {
  if (!supabase || !path) return false;
  const { error } = await supabase.storage.from('onepiece-artworks').remove([path]);
  return !error;
}
