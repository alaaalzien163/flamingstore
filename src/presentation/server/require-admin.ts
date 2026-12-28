import { cache } from 'react';
import { redirect, unstable_rethrow } from 'next/navigation';
import type {
  AdminSession,
  AdminSessionResult,
} from '@/application/auth/admin-auth-service';
import { getAdminAuthService } from '@/infrastructure/container';

const getAdminSessionResult = cache(async (): Promise<AdminSessionResult> => {
  try {
    const authService = await getAdminAuthService();
    return await authService.getSession();
  } catch (error) {
    // Let Next.js handle its own redirect, not-found, and dynamic-rendering
    // interrupts; only turn real failures into an "unavailable" result.
    unstable_rethrow(error);

    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`Unable to verify admin access: ${message}`);
    return { status: 'unavailable' };
  }
});

/**
 * Server-side authorization guard for admin pages and Server Actions.
 *
 * - Unauthenticated visitors are sent to the login page.
 * - Authenticated non-admins are sent through the forced sign-out handler.
 * - Sessions whose admin status cannot be verified are denied and cleared.
 *
 * React's cache() de-duplicates the check when a layout and page both call it
 * during the same render pass.
 */
export async function requireAdminSession(): Promise<AdminSession> {
  const result = await getAdminSessionResult();

  if (result.status === 'authenticated') {
    return result.session;
  }

  if (result.status === 'unauthenticated') {
    redirect('/admin/login');
  }

  if (result.status === 'not-authorized') {
    redirect('/auth/sign-out?reason=not-authorized');
  }

  redirect('/auth/sign-out?reason=verification-failed');
}
