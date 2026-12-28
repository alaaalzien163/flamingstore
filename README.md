# FlamingStore

FlamingStore is a fishing gear e-commerce site built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## Phase 1: Foundation and Supabase Integration

This phase delivers the project foundation, Supabase SSR integration, admin authentication, and the protected admin dashboard shell. Storefront pages and CRUD modules come in later phases.

### Architecture

```text
src/
  app/                 Next.js routes and layouts (presentation entrypoints)
  proxy.ts             Next.js 16 Proxy for Supabase session refresh
  domain/              Framework-independent entities and repository ports
  application/         Admin auth use cases and application ports
  infrastructure/      Supabase clients, env validation, adapters, composition
  presentation/        Server guards, Server Actions, UI components, nav config
```

### Environment

Copy `.env.example` to `.env.local` and set the values from your Supabase project:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Only the public project URL and publishable key belong in this file. Never add a `service_role` or secret key to `NEXT_PUBLIC_*` variables or client code.

### Admin authentication

- Admin login: `/admin/login`
- Protected dashboard: `/admin`
- Access is limited to authenticated users whose id exists in `admin_users`.
- Authenticated users who are not in `admin_users` are signed out and sent back to login with a notice.
- Sessions are verified on the server with `supabase.auth.getClaims()` and refreshed in `src/proxy.ts`.
- Supabase RLS remains the database enforcement layer. No service role key is used.

### Development

```bash
npm run dev
npm run lint
npm run build
```

Open [http://localhost:3000](http://localhost:3000) for the placeholder storefront and [http://localhost:3000/admin/login](http://localhost:3000/admin/login) for the admin login.
