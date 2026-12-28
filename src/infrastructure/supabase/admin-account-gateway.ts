import type { SupabaseClient } from '@supabase/supabase-js';
import type { AdminAccountGateway } from '@/application/auth/ports/admin-account-gateway';
import type { AuthenticatedIdentity } from '@/application/auth/ports/auth-gateway';
import { AdminEmailInUseError } from '@/domain/errors/admin-errors';
import type { Database } from './database.types';
import { createSupabaseQueryError } from './query-error';

const REPOSITORY = 'SupabaseAdminAccountGateway';

function isEmailAlreadyRegistered(
  error: {
    readonly code?: string;
    readonly message?: string;
  },
): boolean {
  const code = error.code?.toLowerCase() ?? '';
  const message = error.message?.toLowerCase() ?? '';

  return (
    code === 'email_exists' ||
    code === 'user_already_exists' ||
    code === 'email_address_already_registered' ||
    message.includes('already been registered') ||
    message.includes('already exists')
  );
}

export class SupabaseAdminAccountGateway implements AdminAccountGateway {
  constructor(private readonly supabase: SupabaseClient<Database>) {}

  async createConfirmedUser(input: {
    readonly email: string;
    readonly password: string;
  }): Promise<AuthenticatedIdentity> {
    const { data, error } = await this.supabase.auth.admin.createUser({
      email: input.email,
      password: input.password,
      // New admins are trusted accounts created after admin authorization, so
      // their email is confirmed to allow immediate sign-in.
      email_confirm: true,
    });

    if (error) {
      if (isEmailAlreadyRegistered(error)) {
        throw new AdminEmailInUseError();
      }

      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'createConfirmedUser',
          table: 'auth',
          query: 'auth.admin.createUser',
          message: 'Admin auth account creation failed',
        },
        error,
        error.status,
      );
    }

    if (!data.user) {
      throw new Error('Supabase admin user creation returned no user.');
    }

    return {
      userId: data.user.id,
      email: data.user.email ?? input.email,
    };
  }

  async deleteUser(userId: string): Promise<void> {
    const { error } = await this.supabase.auth.admin.deleteUser(userId);

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'deleteUser',
          table: 'auth',
          query: 'auth.admin.deleteUser',
          message: 'Admin auth account rollback failed',
        },
        error,
        error.status,
      );
    }
  }
}
