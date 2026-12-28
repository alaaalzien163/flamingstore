import type { AdminUser } from '@/domain/entities/admin-user';
import type { AdminUserRepository } from '@/domain/repositories/admin-user-repository';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';
import type { AuthGateway, AuthenticatedIdentity } from './ports/auth-gateway';

export interface AdminSession {
  readonly userId: string;
  readonly email: string | null;
  readonly admin: AdminUser;
}

export interface LoginAdminInput {
  readonly email: string;
  readonly password: string;
}

export type LoginFieldErrors = Partial<Record<'email' | 'password', string>>;

export type AdminAuthorizationResult =
  | { readonly status: 'authenticated'; readonly session: AdminSession }
  | { readonly status: 'not-authorized' }
  | { readonly status: 'unavailable' };

export type LoginAdminResult =
  | AdminAuthorizationResult
  | { readonly status: 'invalid-input'; readonly fieldErrors: LoginFieldErrors }
  | { readonly status: 'invalid-credentials' };

export type AdminSessionResult =
  | AdminAuthorizationResult
  | { readonly status: 'unauthenticated' };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 254;
const MAX_PASSWORD_LENGTH = 1024;

function validateLoginInput(
  email: string,
  password: string,
  locale: Locale,
): LoginFieldErrors {
  const messages = getMessages(locale).auth;
  const fieldErrors: LoginFieldErrors = {};

  if (!email) {
    fieldErrors.email = messages.emailRequired;
  } else if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    fieldErrors.email = messages.emailInvalid;
  }

  if (!password) {
    fieldErrors.password = messages.passwordRequired;
  } else if (password.length > MAX_PASSWORD_LENGTH) {
    fieldErrors.password = messages.passwordTooLong;
  }

  return fieldErrors;
}

function logFailure(context: string, error: unknown): void {
  const message = error instanceof Error ? error.message : 'Unknown error';
  console.error(`${context}: ${message}`);
}

/**
 * Application service for admin sign-in, session verification, and sign-out.
 * It depends only on domain ports, so the transport and database details stay
 * in the infrastructure layer.
 */
export class AdminAuthService {
  constructor(
    private readonly authGateway: AuthGateway,
    private readonly adminUsers: AdminUserRepository,
  ) {}

  async login(
    input: LoginAdminInput,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<LoginAdminResult> {
    const email = input.email.trim().toLowerCase();
    const password = input.password;
    const fieldErrors = validateLoginInput(email, password, locale);

    if (Object.keys(fieldErrors).length > 0) {
      return { status: 'invalid-input', fieldErrors };
    }

    let identity: AuthenticatedIdentity | null;

    try {
      identity = await this.authGateway.signInWithPassword(email, password);
    } catch (error) {
      logFailure('Admin sign-in request failed', error);
      return { status: 'unavailable' };
    }

    if (!identity) {
      return { status: 'invalid-credentials' };
    }

    const authorization = await this.resolveAdmin(identity);

    if (authorization.status !== 'authenticated') {
      // Never leave a non-admin (or unverifiable) session signed in.
      await this.signOutQuietly();
    }

    return authorization;
  }

  /**
   * Reads and verifies the current session. Infrastructure or provider
   * failures are thrown so the presentation layer can distinguish them from
   * an unauthenticated visitor.
   */
  async getSession(): Promise<AdminSessionResult> {
    const identity = await this.authGateway.getVerifiedIdentity();

    if (!identity) {
      return { status: 'unauthenticated' };
    }

    return this.resolveAdmin(identity);
  }

  async signOut(): Promise<void> {
    await this.authGateway.signOut();
  }

  private async resolveAdmin(
    identity: AuthenticatedIdentity,
  ): Promise<AdminAuthorizationResult> {
    try {
      const admin = await this.adminUsers.findByUserId(identity.userId);

      if (!admin) {
        return { status: 'not-authorized' };
      }

      const session: AdminSession = {
        userId: identity.userId,
        email: identity.email,
        admin,
      };

      return { status: 'authenticated', session };
    } catch (error) {
      logFailure('Admin authorization lookup failed', error);
      return { status: 'unavailable' };
    }
  }

  private async signOutQuietly(): Promise<void> {
    try {
      await this.authGateway.signOut();
    } catch (error) {
      logFailure('Failed to clear unverified admin session', error);
    }
  }
}
