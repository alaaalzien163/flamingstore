export interface AuthenticatedIdentity {
  readonly userId: string;
  readonly email: string | null;
}

/**
 * Port for the authentication provider used by the admin back office.
 * Infrastructure adapters implement this port with Supabase Auth.
 */
export interface AuthGateway {
  /**
   * Returns the signed-in identity, or null when the credentials are rejected.
   * Throws when the provider cannot be reached or returns an unexpected error.
   */
  signInWithPassword(email: string, password: string): Promise<AuthenticatedIdentity | null>;

  /**
   * Returns the signed-in identity, or null when there is no valid session.
   * Throws when the provider cannot be reached or returns an unexpected error,
   * so callers can distinguish an authentication failure from an outage.
   */
  getVerifiedIdentity(): Promise<AuthenticatedIdentity | null>;

  /**
   * Clears the session in the current browser and asks the provider to revoke it.
   */
  signOut(): Promise<void>;
}
