import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  NewSubcategory,
  Subcategory,
  SubcategoryChanges,
} from '@/domain/entities/subcategory';
import {
  SubcategoryInUseError,
  SubcategoryNameConflictError,
  SubcategoryParentNotFoundError,
} from '@/domain/errors/subcategory-errors';
import type {
  SubcategoryListFilters,
  SubcategoryRepository,
} from '@/domain/repositories/subcategory-repository';
import type { Database } from './database.types';
import { escapeLikePattern } from './like-pattern';
import { createSupabaseQueryError } from './query-error';

type SubcategoryRow = Database['public']['Tables']['subcategories']['Row'];
type SubcategoryUpdate = Database['public']['Tables']['subcategories']['Update'];

function mapSubcategory(row: SubcategoryRow): Subcategory {
  return {
    id: row.id,
    mainCategoryId: row.main_category_id,
    name: row.name,
    imagePath: row.image_path,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const REPOSITORY = 'SupabaseSubcategoryRepository';

function mapWriteError(
  error: { readonly code?: string },
  operation: string,
  query: string,
  message: string,
  status?: number,
): Error {
  if (error.code === '23505') {
    return new SubcategoryNameConflictError();
  }

  if (error.code === '23503') {
    return new SubcategoryParentNotFoundError();
  }

  return createSupabaseQueryError(
    {
      repository: REPOSITORY,
      operation,
      table: 'subcategories',
      query,
      message,
    },
    error,
    status,
  );
}

export class SupabaseSubcategoryRepository implements SubcategoryRepository {
  constructor(private readonly supabase: SupabaseClient<Database>) {}

  async findAll(filters: SubcategoryListFilters): Promise<Subcategory[]> {
    let query = this.supabase
      .from('subcategories')
      .select('*')
      .order('sort_order', { ascending: filters.sort === 'asc' })
      .order('name', { ascending: true })
      .order('created_at', { ascending: true });

    const trimmedSearch = filters.search?.trim();

    if (trimmedSearch) {
      query = query.ilike('name', `%${escapeLikePattern(trimmedSearch)}%`);
    }

    if (filters.mainCategoryId) {
      query = query.eq('main_category_id', filters.mainCategoryId);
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
          table: 'subcategories',
          query:
            'select * from subcategories with optional escaped name, parent, status filters ordered by sort_order, name, created_at',
          message: 'Subcategory list query failed',
        },
        error,
        status,
      );
    }

    return (data ?? []).map(mapSubcategory);
  }

  async findActiveByMainCategoryId(
    mainCategoryId: string,
  ): Promise<Subcategory[]> {
    // Public storefront query: only active subcategories of the requested
    // active parent, ordered by sort_order. is_active is filtered explicitly
    // rather than relying on RLS so admin-session visitors cannot see
    // inactive subcategories.
    const { data, error, status } = await this.supabase
      .from('subcategories')
      .select('*')
      .eq('main_category_id', mainCategoryId)
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true })
      .order('id', { ascending: true });

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findActiveByMainCategoryId',
          table: 'subcategories',
          query:
            'select * from subcategories where main_category_id = $1 and is_active = true ordered by sort_order, name, id',
          message: 'Active subcategory list query failed',
        },
        error,
        status,
      );
    }

    return (data ?? []).map(mapSubcategory);
  }

  async findActiveByIds(ids: readonly string[]): Promise<Subcategory[]> {
    const uniqueIds = [...new Set(ids)];

    if (uniqueIds.length === 0) {
      return [];
    }

    // Public batch query: explicit is_active filter independent of RLS so
    // cart and checkout flows never expose inactive subcategories.
    const { data, error, status } = await this.supabase
      .from('subcategories')
      .select('*')
      .in('id', uniqueIds)
      .eq('is_active', true)
      .order('id', { ascending: true });

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findActiveByIds',
          table: 'subcategories',
          query:
            'select * from subcategories where id in (...) and is_active = true ordered by id',
          message: 'Active subcategory batch lookup failed',
        },
        error,
        status,
      );
    }

    return (data ?? []).map(mapSubcategory);
  }

  async findById(id: string): Promise<Subcategory | null> {
    const { data, error, status } = await this.supabase
      .from('subcategories')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findById',
          table: 'subcategories',
          query: 'select * from subcategories where id = $1',
          message: 'Subcategory lookup failed',
        },
        error,
        status,
      );
    }

    return data ? mapSubcategory(data) : null;
  }

  async findActiveById(id: string): Promise<Subcategory | null> {
    const { data, error, status } = await this.supabase
      .from('subcategories')
      .select('*')
      .eq('id', id)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findActiveById',
          table: 'subcategories',
          query:
            'select * from subcategories where id = $1 and is_active = true',
          message: 'Active subcategory lookup failed',
        },
        error,
        status,
      );
    }

    return data ? mapSubcategory(data) : null;
  }

  async create(input: NewSubcategory): Promise<Subcategory> {
    const { data, error, status } = await this.supabase
      .from('subcategories')
      .insert({
        main_category_id: input.mainCategoryId,
        name: input.name,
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
        'insert into subcategories returning *',
        'Subcategory insert failed',
        status,
      );
    }

    return mapSubcategory(data);
  }

  async update(
    id: string,
    changes: SubcategoryChanges,
  ): Promise<Subcategory | null> {
    const update: SubcategoryUpdate = {};

    if (changes.mainCategoryId !== undefined) {
      update.main_category_id = changes.mainCategoryId;
    }

    if (changes.name !== undefined) {
      update.name = changes.name;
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
      .from('subcategories')
      .update(update)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) {
      throw mapWriteError(
        error,
        'update',
        'update subcategories set ... where id = $1 returning *',
        'Subcategory update failed',
        status,
      );
    }

    return data ? mapSubcategory(data) : null;
  }

  async delete(id: string): Promise<boolean> {
    const { data, error, status } = await this.supabase
      .from('subcategories')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) {
      if (error.code === '23503') {
        throw new SubcategoryInUseError();
      }

      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'delete',
          table: 'subcategories',
          query: 'delete from subcategories where id = $1 returning id',
          message: 'Subcategory delete failed',
        },
        error,
        status,
      );
    }

    return data !== null;
  }

  async countProducts(subcategoryId: string): Promise<number> {
    // No is_active filter here: every linked product, active or inactive,
    // blocks deletion through the products.subcategory_id foreign key.
    const { count, error, status } = await this.supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('subcategory_id', subcategoryId);

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'countProducts',
          table: 'products',
          query: 'select count(id) from products where subcategory_id = $1',
          message: 'Subcategory product count failed',
        },
        error,
        status,
      );
    }

    return count ?? 0;
  }
}
