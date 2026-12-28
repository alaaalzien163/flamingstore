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

Only the public project URL and publishable key belong in `NEXT_PUBLIC_*` variables. Never add a `service_role` or secret key to `NEXT_PUBLIC_*` variables or client code.

To create additional admins from the admin console, you may also set a server-only `SUPABASE_SERVICE_ROLE_KEY` (never prefixed with `NEXT_PUBLIC_`). It is read only on the server by the `/admin/admins` Server Action after `requireAdminSession()` authorizes the caller. Without it, use the Supabase Dashboard procedure below.

### Database migrations

Apply the SQL files in `supabase/migrations/` to your Supabase project. In particular, `20261228000000_make_products_price_nullable.sql` makes `products.price` nullable so products can be priced on request (SQL `NULL`), and `20261228000001_add_product_description.sql` adds the optional nullable `products.description` text column without changing existing product rows.

### Admin authentication and multiple admins

- Admin login: `/admin/login`
- Protected dashboard: `/admin`
- Access is limited to authenticated users whose id exists in `admin_users`.
- Any account registered in `admin_users` can access `/admin`; multiple admin accounts are supported.
- Authenticated users who are not in `admin_users` are denied, signed out, and sent back to login with a clear notice.
- Sessions are verified on the server with `supabase.auth.getClaims()` and refreshed in `src/proxy.ts`.
- Supabase RLS remains the database enforcement layer.

#### Creating an admin from the admin console

1. Set `SUPABASE_SERVICE_ROLE_KEY` as a server-only environment variable (no `NEXT_PUBLIC_` prefix) and restart the app.
2. Sign in to `/admin` with an existing admin account.
3. Open **Admins** (`/admin/admins`), enter the new admin's email and a password of at least 8 characters, and submit.
4. The server creates a confirmed Supabase Auth user, registers its id in `admin_users`, and rolls back the auth user if registration fails.
5. Share the password securely. The new admin can sign in at `/admin/login`.

Existing admins cannot use the form to grant or re-create access for their own email address; another admin must provision it.

#### Creating an admin manually in the Supabase Dashboard

Use this procedure when you do not want to configure a service role key:

1. In Supabase Dashboard → **Authentication → Users**, create or invite the user with an email and password. Ensure the email is confirmed so the user can sign in.
2. Copy the new user's UUID from **Authentication → Users**.
3. In **Table Editor → `admin_users`**, insert a row with `user_id` set to that UUID.
4. The user can now sign in at `/admin/login`. Users with an auth account but no matching `admin_users` row are signed out and denied access.
5. To remove admin access, delete the matching row from `admin_users` (and optionally the auth user).

### Development

```bash
npm run dev
npm run lint
npm run build
```

Open [http://localhost:3000](http://localhost:3000) for the placeholder storefront and [http://localhost:3000/admin/login](http://localhost:3000/admin/login) for the admin login.
