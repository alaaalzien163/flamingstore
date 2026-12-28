import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseServiceRoleEnv } from '@/infrastructure/config/env';
import type { Database } from './database.types';

/**
 * Creates a server-only Supabase client with the service role key. The key
 * bypasses RLS, so this client must only be used inside server-side actions
 * and pages after `requireAdminSession()` has authorized the caller. Never
 * import this module from a Client Component.
 */
export function createSupabaseAdminClient(): SupabaseClient<Database> {
  if (typeof window !== 'undefined') {
    throw new Error(
      'The Supabase service role client is only available on the server.',
    );
  }

  const { supabaseUrl, supabaseServiceRoleKey } = getSupabaseServiceRoleEnv();

  return createClient<Database>(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}
