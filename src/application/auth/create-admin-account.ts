import { AdminEmailInUseError } from '@/domain/errors/admin-errors';
import type { AdminUser } from '@/domain/entities/admin-user';
import type { AdminUserRepository } from '@/domain/repositories/admin-user-repository';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';
import type { AdminAccountGateway } from './ports/admin-account-gateway';

export interface CreateAdminAccountInput {
  readonly actorEmail: string | null;
  readonly email: string;
  readonly password: string;
}

export interface CreateAdminAccountFieldErrors {
  readonly email?: string;
  readonly password?: string;
}

export type CreateAdminAccountResult =
  | {
      readonly status: 'created';
      readonly admin: AdminUser;
      readonly email: string;
    }
  | {
      readonly status: 'invalid-input';
      readonly fieldErrors: CreateAdminAccountFieldErrors;
    }
  | { readonly status: 'save-failed' };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 254;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 1024;

function logFailure(context: string, error: unknown): void {
  const message = error instanceof Error ? error.message : 'Unknown error';
  console.error(`${context}: ${message}`);
}

/**
 * Creates a new administrator. A Supabase Auth user alone is never enough:
 * the new auth user id must also be registered in `admin_users` before the
 * account can access the admin console. If that registration fails, the
 * freshly created auth user is removed again as a rollback.
 */
export class CreateAdminAccountUseCase {
  constructor(
    private readonly accountGateway: AdminAccountGateway,
    private readonly adminUsers: AdminUserRepository,
  ) {}

  async execute(
    input: CreateAdminAccountInput,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<CreateAdminAccountResult> {
    const messages = getMessages(locale).auth;
    const email = input.email.trim().toLowerCase();
    const password = input.password;
    const fieldErrors: {
      email?: string;
      password?: string;
    } = {};

    if (!email) {
      fieldErrors.email = messages.emailRequired;
    } else if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
      fieldErrors.email = messages.emailInvalid;
    } else if (
      input.actorEmail &&
      email === input.actorEmail.trim().toLowerCase()
    ) {
      // Existing admins cannot use this flow to alter or re-grant their own
      // account; another administrator must provision additional admins.
      fieldErrors.email = messages.selfGrant;
    }

    if (!password) {
      fieldErrors.password = messages.passwordRequired;
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      fieldErrors.password = messages.passwordTooShort;
    } else if (password.length > MAX_PASSWORD_LENGTH) {
      fieldErrors.password = messages.passwordTooLong;
    }

    if (Object.keys(fieldErrors).length > 0) {
      return { status: 'invalid-input', fieldErrors };
    }

    let identity: { readonly userId: string; readonly email: string | null };

    try {
      identity = await this.accountGateway.createConfirmedUser({
        email,
        password,
      });
    } catch (error) {
      if (error instanceof AdminEmailInUseError) {
        return {
          status: 'invalid-input',
          fieldErrors: { email: messages.emailInUse },
        };
      }

      logFailure('Admin auth account creation failed', error);
      return { status: 'save-failed' };
    }

    try {
      const admin = await this.adminUsers.create({ userId: identity.userId });
      return {
        status: 'created',
        admin,
        email: identity.email ?? email,
      };
    } catch (error) {
      logFailure('Admin user registration failed', error);

      try {
        await this.accountGateway.deleteUser(identity.userId);
      } catch (cleanupError) {
        logFailure(
          'Admin auth account rollback failed after registration error',
          cleanupError,
        );
      }

      return { status: 'save-failed' };
    }
  }
}
