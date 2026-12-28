-- Adds an optional product description without modifying existing product data.
-- Existing rows receive NULL until an admin provides a description.
alter table public.products
  add column if not exists description text;

comment on column public.products.description is
  'Optional long-form product description. NULL means no description is shown on the storefront.';
