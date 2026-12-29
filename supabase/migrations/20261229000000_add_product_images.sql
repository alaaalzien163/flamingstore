-- Add a normalized product image gallery while keeping products.image_path as
-- the synchronized primary-image path for lightweight storefront listings.

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  display_order integer not null default 0 check (display_order >= 0),
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index if not exists product_images_product_storage_path_key
  on public.product_images (product_id, storage_path);

create index if not exists product_images_product_display_order_idx
  on public.product_images (product_id, display_order);

create unique index if not exists product_images_one_primary_per_product
  on public.product_images (product_id)
  where is_primary;

create index if not exists product_images_product_id_idx
  on public.product_images (product_id);

-- Move each existing single product image into the gallery without creating
-- duplicate rows or removing the legacy products.image_path column.
insert into public.product_images (
  product_id,
  storage_path,
  display_order,
  is_primary
)
select
  p.id,
  p.image_path,
  0,
  true
from public.products p
where p.image_path is not null
  and btrim(p.image_path) <> ''
  and not exists (
    select 1
    from public.product_images pi
    where pi.product_id = p.id
      and pi.storage_path = p.image_path
  )
on conflict (product_id, storage_path) do nothing;

create or replace function public.enforce_product_images_max_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  existing_count integer;
begin
  if tg_op = 'UPDATE' then
    select count(*)
      into existing_count
      from public.product_images
     where product_id = new.product_id
       and id <> new.id;
  else
    select count(*)
      into existing_count
      from public.product_images
     where product_id = new.product_id;
  end if;

  if existing_count >= 4 then
    raise exception 'A product can have at most 4 images.'
      using errcode = '23514';
  end if;

  return new;
end;
$$;

drop trigger if exists product_images_max_count on public.product_images;

create trigger product_images_max_count
before insert or update on public.product_images
for each row execute function public.enforce_product_images_max_count();

alter table public.product_images enable row level security;

-- Public storefronts can read images only for active products.
drop policy if exists "Product images are publicly readable for active products"
  on public.product_images;

create policy "Product images are publicly readable for active products"
on public.product_images
for select
using (
  exists (
    select 1
    from public.products p
    where p.id = product_id
      and p.is_active = true
  )
);

-- Registered admins can read and manage every product image. Table RLS
-- remains the enforcement layer; this mirrors the admin_users authorization
-- used by the rest of the admin console.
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

grant select on public.product_images to anon, authenticated;
grant insert, update, delete on public.product_images to authenticated;

-- Refresh PostgREST's schema cache so the new table is available immediately.
notify pgrst, 'reload schema';
