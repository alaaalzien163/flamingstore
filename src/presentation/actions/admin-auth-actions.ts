'use server';

import { redirect } from 'next/navigation';
import type { LoginAdminResult } from '@/application/auth/admin-auth-service';
import { getAdminAuthService } from '@/infrastructure/container';
import { getLocale } from '@/presentation/i18n/server';
import { getMessages } from '@/i18n/messages';
import type { LoginFormState } from './login-form-state';

function readFormField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown error';
}

export async function loginAdminAction(
  previousState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  void previousState;

  const email = readFormField(formData, 'email');
  const password = readFormField(formData, 'password');
  const locale = await getLocale();
  const messages = getMessages(locale).auth;

  let result: LoginAdminResult;

  try {
    const authService = await getAdminAuthService();
    result = await authService.login({ email, password }, locale);
  } catch (error) {
    console.error(`Admin login failed: ${errorMessage(error)}`);
    return { status: 'error', message: messages.genericError };
  }

  // redirect() throws internally, so it must stay outside the try/catch.
  if (result.status === 'authenticated') {
    redirect('/admin/products');
  }

  switch (result.status) {
    case 'invalid-input':
      return { status: 'error', fieldErrors: result.fieldErrors };
    case 'invalid-credentials':
      return {
        status: 'error',
        message: messages.invalidCredentials,
      };
    case 'not-authorized':
      return {
        status: 'error',
        message: messages.notAuthorized,
      };
    case 'unavailable':
      return { status: 'error', message: messages.genericError };
  }
}

export async function logoutAdminAction(): Promise<void> {
  try {
    const authService = await getAdminAuthService();
    await authService.signOut();
  } catch (error) {
    // The client-side session is cleared as part of signOut before the network
    // revoke request, so still send the user to the login screen.
    console.error(`Admin logout failed: ${errorMessage(error)}`);
  }

  redirect('/admin/login?reason=signed-out');
}
