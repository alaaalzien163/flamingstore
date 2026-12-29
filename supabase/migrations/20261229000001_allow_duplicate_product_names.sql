-- Allow multiple products to share the same name.
--
-- Product name uniqueness was enforced by the original products table schema.
-- The base schema is not stored in this repository, so discover and remove
-- only unique constraints/indexes on public.products that include the product
-- name column. The primary key and all constraints/indexes on other tables
-- (including category and product_images uniqueness) are left untouched.

do $$
declare
  target record;
begin
  -- Drop unique constraints on public.products whose definition includes the
  -- product name column (for example UNIQUE (subcategory_id, name) or
  -- UNIQUE (name)). contype = 'u' excludes primary-key constraints.
  for target in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'products'
      and c.contype = 'u'
      and pg_get_constraintdef(c.oid) ~* '\mname\M'
  loop
    raise notice 'Dropping product-name unique constraint: %', target.conname;
    execute format(
      'alter table public.products drop constraint %I',
      target.conname
    );
  end loop;

  -- Drop standalone unique indexes on public.products whose key includes the
  -- product name column. Indexes backing constraints were already removed by
  -- the constraint loop above.
  for target in
    select ci.relname as indexname
    from pg_index i
    join pg_class t on t.oid = i.indrelid
    join pg_namespace n on n.oid = t.relnamespace
    join pg_class ci on ci.oid = i.indexrelid
    where n.nspname = 'public'
      and t.relname = 'products'
      and i.indisunique
      and not i.indisprimary
      and not exists (
        select 1
        from pg_constraint c
        where c.conindid = i.indexrelid
          and c.contype in ('p', 'u', 'x')
      )
      and pg_get_indexdef(i.indexrelid) ~* 'USING [a-z0-9_]+ \(.*\mname\M'
  loop
    raise notice 'Dropping product-name unique index: %', target.indexname;
    execute format(
      'drop index if exists public.%I',
      target.indexname
    );
  end loop;
end
$$;
