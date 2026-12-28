import type { AuthenticatedIdentity } from './auth-gateway';

/**
 * Privileged server-only port for managing Supabase Auth accounts that back
 * additional administrators. Implementations must only use server credentials
 * and must never be imported into browser code.
 */
export interface AdminAccountGateway {
  /**
   * Creates an auth account whose email is already confirmed so the new admin
   * can sign in immediately. Throws AdminEmailInUseError when the email already
   * belongs to an auth account.
   */
  createConfirmedUser(input: {
    readonly email: string;
    readonly password: string;
  }): Promise<AuthenticatedIdentity>;

  /** Removes an auth account after a failed admin registration rollback. */
  deleteUser(userId: string): Promise<void>;
}
