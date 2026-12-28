import { createServerClient } from '@supabase/ssr';
import { io } from 'next/cache';
import { cookies } from 'next/headers';
import { getSupabasePublicEnv } from '@/infrastructure/config/env';
import type { Database } from './database.types';

/**
 * Creates a request-scoped Supabase client for Server Components, Server
 * Actions, and Route Handlers. Do not cache or reuse this client across requests.
 */
export async function createServerSupabaseClient() {
  // Supabase Auth's session loader reads the clock (Date.now()) to check token
  // expiry when a session cookie is present. With Partial Prefetching,
  // cookies() can resolve while prerendering, so mark the following query work
  // as request-time to keep that clock read out of runtime prerenders.
  await io();
  const cookieStore = await cookies();
  const { supabaseUrl, supabasePublishableKey } = getSupabasePublicEnv();

  return createServerClient<Database>(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot write cookies. This is expected when the
          // session is refreshed there; src/proxy.ts writes the refreshed
          // cookies to the response.
        }
      },
    },
  });
}
