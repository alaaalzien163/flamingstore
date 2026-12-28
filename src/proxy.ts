import type { NextRequest } from 'next/server';
import { updateSession } from '@/infrastructure/supabase/proxy';

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Run on all routes except Next.js internals and static image assets.
     * Session refresh needs to cover every page and Server Action request.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};
