import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  NewProduct,
  Product,
  ProductChanges,
} from '@/domain/entities/product';
import {
  ProductNameConflictError,
  ProductSubcategoryNotFoundError,
} from '@/domain/errors/product-errors';
import type {
  ProductListFilters,
  ProductRepository,
} from '@/domain/repositories/product-repository';
import type { Database } from './database.types';
import { escapeLikePattern } from './like-pattern';
import { createSupabaseQueryError } from './query-error';

type ProductRow = Database['public']['Tables']['products']['Row'];
type ProductUpdate = Database['public']['Tables']['products']['Update'];

/**
 * Converts a price returned by PostgREST into the canonical two-decimal
 * string used by the domain. The database column is NUMERIC(12,2), so the
 * value never needs exponent notation; formatting stays string-based.
 */
function toCanonicalPrice(value: number | string | null): string | null {
  if (value === null) {
    return null;
  }

  const raw = typeof value === 'number' ? String(value) : value.trim();
  const match = /^(\d+)(?:\.(\d+))?$/.exec(raw);

  if (!match) {
    return raw;
  }

  const fractionPart = (match[2] ?? '').padEnd(2, '0').slice(0, 2);
  return `${match[1]}.${fractionPart}`;
}

function toDatabasePrice(canonicalPrice: string | null): number | null {
  if (canonicalPrice === null) {
    return null;
  }

  // Validation and normalization happen on decimal strings. The typed
  // Supabase client expects a JSON number for numeric(12,2); converting the
  // canonical string here avoids performing floating-point arithmetic.
  return Number(canonicalPrice);
}

function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    subcategoryId: row.subcategory_id,
    name: row.name,
    description: row.description,
    price: toCanonicalPrice(row.price),
    imagePath: row.image_path,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const REPOSITORY = 'SupabaseProductRepository';

function mapWriteError(
  error: { readonly code?: string },
  operation: string,
  query: string,
  message: string,
  status?: number,
): Error {
  if (error.code === '23505') {
    return new ProductNameConflictError();
  }

  if (error.code === '23503') {
    return new ProductSubcategoryNotFoundError();
  }

  return createSupabaseQueryError(
    {
      repository: REPOSITORY,
      operation,
      table: 'products',
      query,
      message,
    },
    error,
    status,
  );
}

export class SupabaseProductRepository implements ProductRepository {
  constructor(private readonly supabase: SupabaseClient<Database>) {}

  async findAll(filters: ProductListFilters): Promise<Product[]> {
    if (filters.subcategoryIds && filters.subcategoryIds.length === 0) {
      return [];
    }

    const ascending = filters.sortDirection === 'asc';
    let query = this.supabase
      .from('products')
      .select('*')
      .order(filters.sortBy, { ascending })
      .order('name', { ascending: true })
      .order('created_at', { ascending: true })
      .order('id', { ascending: true });

    const trimmedSearch = filters.search?.trim();

    if (trimmedSearch) {
      query = query.ilike('name', `%${escapeLikePattern(trimmedSearch)}%`);
    }

    if (filters.subcategoryIds) {
      query = query.in('subcategory_id', [...filters.subcategoryIds]);
    }

    if (filters.status === 'active') {
      query = query.eq('is_active', true);
    } else if (filters.status === 'inactive') {
      query = query.eq('is_active', false);
    }

    const { data, error, status } = await query;

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findAll',
          table: 'products',
          query:
            'select * from products with optional escaped name, subcategory, status filters ordered by requested column, name, created_at, id',
          message: 'Product list query failed',
        },
        error,
        status,
      );
    }

    return (data ?? []).map(mapProduct);
  }

  async findActiveBySubcategoryId(subcategoryId: string): Promise<Product[]> {
    // Public storefront query: only active products for the requested
    // subcategory, ordered by sort_order. is_active is filtered explicitly
    // rather than relying on RLS.
    const { data, error, status } = await this.supabase
      .from('products')
      .select('*')
      .eq('subcategory_id', subcategoryId)
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true })
      .order('id', { ascending: true });

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findActiveBySubcategoryId',
          table: 'products',
          query:
            'select * from products where subcategory_id = $1 and is_active = true ordered by sort_order, name, id',
          message: 'Active product list query failed',
        },
        error,
        status,
      );
    }

    return (data ?? []).map(mapProduct);
  }

  async findActiveByIds(ids: readonly string[]): Promise<Product[]> {
    const uniqueIds = [...new Set(ids)];

    if (uniqueIds.length === 0) {
      return [];
    }

    // Public batch query: explicit is_active filter independent of RLS so
    // cart and checkout flows never show inactive products to any session.
    const { data, error, status } = await this.supabase
      .from('products')
      .select('*')
      .in('id', uniqueIds)
      .eq('is_active', true)
      .order('id', { ascending: true });

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findActiveByIds',
          table: 'products',
          query:
            'select * from products where id in (...) and is_active = true ordered by id',
          message: 'Active product batch lookup failed',
        },
        error,
        status,
      );
    }

    return (data ?? []).map(mapProduct);
  }

  async findById(id: string): Promise<Product | null> {
    const { data, error, status } = await this.supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findById',
          table: 'products',
          query: 'select * from products where id = $1',
          message: 'Product lookup failed',
        },
        error,
        status,
      );
    }

    return data ? mapProduct(data) : null;
  }

  async create(input: NewProduct): Promise<Product> {
    const { data, error, status } = await this.supabase
      .from('products')
      .insert({
        subcategory_id: input.subcategoryId,
        name: input.name,
        description: input.description,
        price: toDatabasePrice(input.price),
        image_path: input.imagePath,
        sort_order: input.sortOrder,
        is_active: input.isActive,
      })
      .select('*')
      .single();

    if (error) {
      throw mapWriteError(
        error,
        'create',
        'insert into products returning *',
        'Product insert failed',
        status,
      );
    }

    return mapProduct(data);
  }

  async update(id: string, changes: ProductChanges): Promise<Product | null> {
    const update: ProductUpdate = {};

    if (changes.subcategoryId !== undefined) {
      update.subcategory_id = changes.subcategoryId;
    }

    if (changes.name !== undefined) {
      update.name = changes.name;
    }

    if (changes.description !== undefined) {
      update.description = changes.description;
    }

    if (changes.price !== undefined) {
      update.price = toDatabasePrice(changes.price);
    }

    if (changes.imagePath !== undefined) {
      update.image_path = changes.imagePath;
    }

    if (changes.sortOrder !== undefined) {
      update.sort_order = changes.sortOrder;
    }

    if (changes.isActive !== undefined) {
      update.is_active = changes.isActive;
    }

    const { data, error, status } = await this.supabase
      .from('products')
      .update(update)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) {
      throw mapWriteError(
        error,
        'update',
        'update products set ... where id = $1 returning *',
        'Product update failed',
        status,
      );
    }

    return data ? mapProduct(data) : null;
  }

  async delete(id: string): Promise<boolean> {
    const { data, error, status } = await this.supabase
      .from('products')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'delete',
          table: 'products',
          query: 'delete from products where id = $1 returning id',
          message: 'Product delete failed',
        },
        error,
        status,
      );
    }

    return data !== null;
  }
}
