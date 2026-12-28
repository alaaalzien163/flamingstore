import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  AuthenticatedIdentity,
  AuthGateway,
} from '@/application/auth/ports/auth-gateway';
import type { Database } from './database.types';
import { createSupabaseQueryError } from './query-error';

const REJECTED_CREDENTIAL_STATUS = 400;
const REPOSITORY = 'SupabaseAuthGateway';

export class SupabaseAuthGateway implements AuthGateway {
  constructor(private readonly supabase: SupabaseClient<Database>) {}

  async signInWithPassword(
    email: string,
    password: string,
  ): Promise<AuthenticatedIdentity | null> {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      // Supabase returns HTTP 400 for invalid credentials and unconfirmed
      // accounts. Treat both as a rejected sign-in without leaking which case
      // occurred. Other failures are surfaced as service errors.
      if (error.status === REJECTED_CREDENTIAL_STATUS) {
        return null;
      }

      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'signInWithPassword',
          table: 'auth',
          query: 'auth.signInWithPassword',
          message: 'Supabase sign-in failed',
        },
        error,
        error.status,
      );
    }

    if (!data.user) {
      return null;
    }

    return {
      userId: data.user.id,
      email: data.user.email ?? null,
    };
  }

  async getVerifiedIdentity(): Promise<AuthenticatedIdentity | null> {
    const { data, error } = await this.supabase.auth.getClaims();

    if (error) {
      // Missing, expired, or invalid sessions are simply unauthenticated.
      if (
        error.name === 'AuthSessionMissingError' ||
        error.status === 400 ||
        error.status === 401 ||
        error.status === 403
      ) {
        return null;
      }

      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'getVerifiedIdentity',
          table: 'auth',
          query: 'auth.getClaims',
          message: 'Supabase session verification failed',
        },
        error,
        error.status,
      );
    }

    if (!data?.claims) {
      return null;
    }

    return {
      userId: data.claims.sub,
      email: data.claims.email ?? null,
    };
  }

  async signOut(): Promise<void> {
    // "local" clears the current browser session first, then asks Supabase to
    // revoke the refresh token. This ensures the cookies are removed even if
    // the revoke request cannot reach the Auth server.
    const { error } = await this.supabase.auth.signOut({ scope: 'local' });

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'signOut',
          table: 'auth',
          query: "auth.signOut({ scope: 'local' })",
          message: 'Supabase sign-out failed',
        },
        error,
        error.status,
      );
    }
  }
}
