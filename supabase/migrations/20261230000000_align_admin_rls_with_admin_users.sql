-- Normalize admin authorization in the database to the same model used by the
-- application: every authenticated user whose id exists in public.admin_users
-- is an administrator. This removes any legacy single-admin assumptions from
-- catalog table policies and Storage policies while keeping public storefront
-- access read-only.
--
-- The base schema was created outside this repository, so the existing
-- policies are discovered and replaced instead of assuming their names.

-- Each authenticated user may read only their own admin_users record. Table
-- policies below check the same row via EXISTS, so there is no recursive RLS
-- evaluation and no need to let every admin list every other admin.
do $$
declare
  policy_record record;
begin
  for policy_record in
    select policyname
    from pg_policies
    where schemaname = 'public'
      and tablename = 'admin_users'
  loop
    execute format(
      'drop policy if exists %I on public.admin_users',
      policy_record.policyname
    );
  end loop;
end
$$;

alter table public.admin_users enable row level security;
revoke all on table public.admin_users from public, anon, authenticated;
grant select on table public.admin_users to authenticated;

drop policy if exists "Users can read their own admin record"
  on public.admin_users;

create policy "Users can read their own admin record"
on public.admin_users
for select
to authenticated
using (user_id = auth.uid());

-- Remove legacy policies on catalog tables and replace them with one complete
-- set based on admin_users membership.
do $$
declare
  target_table text;
  policy_record record;
begin
  foreach target_table in array array[
    'main_categories',
    'subcategories',
    'products',
    'product_images',
    'store_profile'
  ]
  loop
    for policy_record in
      select policyname
      from pg_policies
      where schemaname = 'public'
        and tablename = target_table
    loop
      execute format(
        'drop policy if exists %I on public.%I',
        policy_record.policyname,
        target_table
      );
    end loop;
  end loop;
end
$$;

alter table public.main_categories enable row level security;
alter table public.subcategories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.store_profile enable row level security;

revoke all on table
  public.main_categories,
  public.subcategories,
  public.products,
  public.product_images,
  public.store_profile
from public, anon, authenticated;

grant select on table
  public.main_categories,
  public.subcategories,
  public.products,
  public.product_images,
  public.store_profile
to anon, authenticated;

grant insert, update, delete on table
  public.main_categories,
  public.subcategories,
  public.products,
  public.product_images,
  public.store_profile
to authenticated;

-- Public storefront reads: only active catalog rows and the public profile.
drop policy if exists "Public can read active main categories"
  on public.main_categories;

create policy "Public can read active main categories"
on public.main_categories
for select
to anon, authenticated
using (is_active = true);

drop policy if exists "Public can read active subcategories"
  on public.subcategories;

create policy "Public can read active subcategories"
on public.subcategories
for select
to anon, authenticated
using (is_active = true);

drop policy if exists "Public can read active products"
  on public.products;

create policy "Public can read active products"
on public.products
for select
to anon, authenticated
using (is_active = true);

drop policy if exists "Public can read images of active products"
  on public.product_images;

create policy "Public can read images of active products"
on public.product_images
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.products p
    where p.id = product_id
      and p.is_active = true
  )
);

drop policy if exists "Public can read store profile"
  on public.store_profile;

create policy "Public can read store profile"
on public.store_profile
for select
to anon, authenticated
using (true);

-- Authorized administrators can read and manage every row, including inactive
-- catalog entries. Ordinary authenticated users fail these checks.
drop policy if exists "Admins can manage main categories"
  on public.main_categories;

create policy "Admins can manage main categories"
on public.main_categories
for all
to authenticated
using (
  exists (
    select 1
    from public.admin_users a
    where a.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.admin_users a
    where a.user_id = auth.uid()
  )
);

drop policy if exists "Admins can manage subcategories"
  on public.subcategories;

create policy "Admins can manage subcategories"
on public.subcategories
for all
to authenticated
using (
  exists (
    select 1
    from public.admin_users a
    where a.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.admin_users a
    where a.user_id = auth.uid()
  )
);

drop policy if exists "Admins can manage products"
  on public.products;

create policy "Admins can manage products"
on public.products
for all
to authenticated
using (
  exists (
    select 1
    from public.admin_users a
    where a.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.admin_users a
    where a.user_id = auth.uid()
  )
);

drop policy if exists "Admins can manage product images"
  on public.product_images;

create policy "Admins can manage product images"
on public.product_images
for all
to authenticated
using (
  exists (
    select 1
    from public.admin_users a
    where a.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.admin_users a
    where a.user_id = auth.uid()
  )
);

drop policy if exists "Admins can manage store profile"
  on public.store_profile;

create policy "Admins can manage store profile"
on public.store_profile
for all
to authenticated
using (
  exists (
    select 1
    from public.admin_users a
    where a.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.admin_users a
    where a.user_id = auth.uid()
  )
);

-- Storage: public reads for the storefront bucket and admin-only object
-- management for every admin_users member. Drop legacy bucket-specific
-- policies first so any previous single-admin policy cannot be restrictive.
do $$
declare
  policy_record record;
begin
  if to_regclass('storage.objects') is not null then
    for policy_record in
      select policyname
      from pg_policies
      where schemaname = 'storage'
        and tablename = 'objects'
        and (
          coalesce(qual, '') ilike '%flamingstore-images%'
          or coalesce(with_check, '') ilike '%flamingstore-images%'
          or policyname ilike '%flamingstore%'
        )
    loop
      execute format(
        'drop policy if exists %I on storage.objects',
        policy_record.policyname
      );
    end loop;
  end if;
end
$$;

drop policy if exists "FlamingStore public image reads"
  on storage.objects;

create policy "FlamingStore public image reads"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'flamingstore-images');

drop policy if exists "FlamingStore admins manage images"
  on storage.objects;

create policy "FlamingStore admins manage images"
on storage.objects
for all
to authenticated
using (
  bucket_id = 'flamingstore-images'
  and exists (
    select 1
    from public.admin_users a
    where a.user_id = auth.uid()
  )
)
with check (
  bucket_id = 'flamingstore-images'
  and exists (
    select 1
    from public.admin_users a
    where a.user_id = auth.uid()
  )
);

notify pgrst, 'reload schema';
