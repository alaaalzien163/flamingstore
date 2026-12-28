-- Allow products to be priced on request by storing SQL NULL in products.price.
-- Empty/whitespace price input is validated to null in the application layer
-- and written as NULL, never as 0 or an empty string.
alter table public.products
  alter column price drop not null;

-- Remove any legacy default (such as 0) so omitted prices remain NULL rather
-- than silently becoming a numeric zero.
alter table public.products
  alter column price drop default;
