import { createBrowserClient } from '@supabase/ssr';
import { getSupabasePublicEnv } from '@/infrastructure/config/env';
import type { Database } from './database.types';

/**
 * Creates the browser Supabase client for Client Components.
 * Call this inside Client Components or browser-only event handlers.
 */
export function createBrowserSupabaseClient() {
  const { supabaseUrl, supabasePublishableKey } = getSupabasePublicEnv();

  return createBrowserClient<Database>(supabaseUrl, supabasePublishableKey);
}
