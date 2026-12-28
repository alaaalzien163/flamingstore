import { NextResponse, type NextRequest } from 'next/server';
import { getAdminAuthService } from '@/infrastructure/container';

const ALLOWED_REASONS = new Set(['signed-out', 'not-authorized', 'verification-failed']);

/**
 * Clears the Supabase session in the browser and redirects to the admin login
 * page. Used for explicit sign-out links and forced sign-out of authenticated
 * users who are not listed in admin_users.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const requestedReason = request.nextUrl.searchParams.get('reason');
  const reason =
    requestedReason && ALLOWED_REASONS.has(requestedReason)
      ? requestedReason
      : 'signed-out';

  try {
    const authService = await getAdminAuthService();
    await authService.signOut();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`Forced admin sign-out failed: ${message}`);
  }

  const loginUrl = new URL('/admin/login', request.url);
  loginUrl.searchParams.set('reason', reason);

  const response = NextResponse.redirect(loginUrl, { status: 303 });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
