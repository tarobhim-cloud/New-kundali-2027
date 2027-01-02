import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://qufkoiiptzxhexqgslsi.supabase.co';

function sanitizeSupabaseUrl(raw: string | undefined): string {
  const candidate = (raw?.trim() || DEFAULT_SUPABASE_URL).replace(/\/+$/, '');
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:') return parsed.origin;
  } catch {
    // fall through to empty string
  }
  return '';
}

export const supabaseUrl = sanitizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL);

const rawAnonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  ''
).trim();
const isPlaceholder =
  !rawAnonKey ||
  rawAnonKey === 'YOUR_SUPABASE_ANON_KEY' ||
  rawAnonKey === 'MY_SUPABASE_ANON_KEY' ||
  rawAnonKey === 'YOUR_SUPABASE_PUBLISHABLE_KEY';

// Only the public browser anon/publishable key belongs in VITE_SUPABASE_ANON_KEY.
// Never place the service_role secret key in frontend code or VITE_* variables.
export const isSupabaseConfigured = Boolean(supabaseUrl && !isPlaceholder);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, rawAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
