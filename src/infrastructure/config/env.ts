export interface SupabasePublicEnv {
  readonly supabaseUrl: string;
  readonly supabasePublishableKey: string;
}

export interface SupabaseServiceRoleEnv {
  readonly supabaseUrl: string;
  readonly supabaseServiceRoleKey: string;
}

export class EnvironmentConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EnvironmentConfigurationError';
  }
}

let cachedPublicEnv: SupabasePublicEnv | null = null;
let cachedServiceRoleEnv: SupabaseServiceRoleEnv | null = null;

function validateSupabaseUrl(rawValue: string | undefined): string {
  const value = rawValue?.trim();

  if (!value) {
    throw new EnvironmentConfigurationError(
      'Missing NEXT_PUBLIC_SUPABASE_URL. Add your Supabase project URL to .env.local.',
    );
  }

  let parsed: URL;

  try {
    parsed = new URL(value);
  } catch {
    throw new EnvironmentConfigurationError(
      'NEXT_PUBLIC_SUPABASE_URL must be a valid URL, for example https://your-project.supabase.co.',
    );
  }

  const isLocalHost =
    parsed.hostname === 'localhost' ||
    parsed.hostname === '127.0.0.1' ||
    parsed.hostname === '[::1]';

  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLocalHost)) {
    throw new EnvironmentConfigurationError(
      'NEXT_PUBLIC_SUPABASE_URL must use https (http is allowed only for local development).',
    );
  }

  if (parsed.username || parsed.password) {
    throw new EnvironmentConfigurationError(
      'NEXT_PUBLIC_SUPABASE_URL must not contain credentials.',
    );
  }

  if ((parsed.pathname !== '/' && parsed.pathname !== '') || parsed.search || parsed.hash) {
    throw new EnvironmentConfigurationError(
      'NEXT_PUBLIC_SUPABASE_URL must be the project base URL without a path, query, or hash.',
    );
  }

  return parsed.origin;
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const segments = token.split('.');

  if (segments.length !== 3) {
    return null;
  }

  try {
    const encodedPayload = segments[1];
    const base64 = encodedPayload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const parsed: unknown = JSON.parse(atob(padded));

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return null;
    }

    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

function validatePublishableKey(rawValue: string | undefined): string {
  const value = rawValue?.trim();

  if (!value) {
    throw new EnvironmentConfigurationError(
      'Missing NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Add your Supabase publishable key to .env.local.',
    );
  }

  if (value.startsWith('sb_secret_')) {
    throw new EnvironmentConfigurationError(
      'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must be a publishable key, never a secret or service role key.',
    );
  }

  if (value.startsWith('sb_publishable_')) {
    return value;
  }

  const legacyPayload = decodeJwtPayload(value);
  const legacyRole = legacyPayload?.role;

  if (legacyRole === 'service_role') {
    throw new EnvironmentConfigurationError(
      'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must be a publishable key, never a service role key.',
    );
  }

  if (legacyRole !== 'anon') {
    throw new EnvironmentConfigurationError(
      'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must be a Supabase publishable key (or a legacy anon key).',
    );
  }

  return value;
}

/**
 * Reads and validates the public Supabase configuration.
 * Validation is lazy so missing values fail clearly at request time rather
 * than while statically analyzing routes during a build.
 */
export function getSupabasePublicEnv(): SupabasePublicEnv {
  if (cachedPublicEnv) {
    return cachedPublicEnv;
  }

  cachedPublicEnv = {
    supabaseUrl: validateSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL),
    supabasePublishableKey: validatePublishableKey(
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    ),
  };

  return cachedPublicEnv;
}

function validateServiceRoleKey(rawValue: string | undefined): string {
  const value = rawValue?.trim();

  if (!value) {
    throw new EnvironmentConfigurationError(
      'Missing SUPABASE_SERVICE_ROLE_KEY. Add your Supabase service role key to the server environment to manage admin accounts.',
    );
  }

  if (value.startsWith('sb_secret_')) {
    return value;
  }

  if (value.startsWith('sb_publishable_')) {
    throw new EnvironmentConfigurationError(
      'SUPABASE_SERVICE_ROLE_KEY must be a Supabase secret or service role key, never a publishable key.',
    );
  }

  const legacyPayload = decodeJwtPayload(value);
  const legacyRole = legacyPayload?.role;

  if (legacyRole !== 'service_role') {
    throw new EnvironmentConfigurationError(
      'SUPABASE_SERVICE_ROLE_KEY must be a Supabase secret or legacy service role key.',
    );
  }

  return value;
}

/**
 * Reads the privileged server-only Supabase configuration. The service role key
 * bypasses Row Level Security and must never reach the browser: it is read
 * lazily, only from server-side code, and never exposed through a NEXT_PUBLIC
 * variable. Callers must authorize the administrator before using it.
 */
export function getSupabaseServiceRoleEnv(): SupabaseServiceRoleEnv {
  if (typeof window !== 'undefined') {
    throw new EnvironmentConfigurationError(
      'Supabase service role configuration is only available on the server.',
    );
  }

  if (cachedServiceRoleEnv) {
    return cachedServiceRoleEnv;
  }

  cachedServiceRoleEnv = {
    supabaseUrl: validateSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL),
    supabaseServiceRoleKey: validateServiceRoleKey(
      process.env.SUPABASE_SERVICE_ROLE_KEY,
    ),
  };

  return cachedServiceRoleEnv;
}

/**
 * Reports whether server-side admin provisioning is configured, without
 * throwing. Used by the admin UI to show setup guidance when the key is absent.
 */
export function isSupabaseServiceRoleConfigured(): boolean {
  try {
    getSupabaseServiceRoleEnv();
    return true;
  } catch {
    return false;
  }
}
