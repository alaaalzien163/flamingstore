'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { CreateAdminAccountResult } from '@/application/auth/create-admin-account';
import { isSupabaseServiceRoleConfigured } from '@/infrastructure/config/env';
import { getCreateAdminAccountUseCase } from '@/infrastructure/container';
import { getLocale } from '@/presentation/i18n/server';
import { requireAdminSession } from '@/presentation/server/require-admin';
import { getMessages } from '@/i18n/messages';
import { readFormField } from './action-form-data';
import type { AdminAccountFormState } from './admin-account-action-state';

/**
 * Server Action for creating an additional administrator. The caller must
 * already be an authorized admin; the privileged service role client is only
 * used on the server after that check. Creating the auth account and the
 * admin_users row are coordinated by the application use case.
 */
export async function createAdminAccountAction(
  previousState: AdminAccountFormState,
  formData: FormData,
): Promise<AdminAccountFormState> {
  void previousState;

  const session = await requireAdminSession();
  const email = readFormField(formData, 'email');
  const password = readFormField(formData, 'password');
  const locale = await getLocale();
  const messages = getMessages(locale).auth;

  if (!isSupabaseServiceRoleConfigured()) {
    return { status: 'error', message: messages.adminNotConfigured };
  }

  let result: CreateAdminAccountResult;

  try {
    const useCase = await getCreateAdminAccountUseCase();
    result = await useCase.execute(
      {
        actorEmail: session.email,
        email,
        password,
      },
      locale,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`Admin account creation action failed: ${message}`);
    return { status: 'error', message: messages.adminCreateFailed };
  }

  // redirect() throws internally, so it must stay outside the try/catch.
  if (result.status === 'created') {
    revalidatePath('/admin/admins');
    redirect('/admin/admins?notice=created');
  }

  if (result.status === 'invalid-input') {
    return {
      status: 'error',
      message: messages.adminInvalidInput,
      fieldErrors: result.fieldErrors,
    };
  }

  return { status: 'error', message: messages.adminCreateFailed };
}
