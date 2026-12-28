import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  MainCategory,
  MainCategoryChanges,
  NewMainCategory,
} from '@/domain/entities/main-category';
import { MainCategoryInUseError } from '@/domain/errors/main-category-errors';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import type { Database } from './database.types';
import { escapeLikePattern } from './like-pattern';
import { createSupabaseQueryError } from './query-error';

type MainCategoryRow = Database['public']['Tables']['main_categories']['Row'];
type MainCategoryUpdate = Database['public']['Tables']['main_categories']['Update'];

const REPOSITORY = 'SupabaseMainCategoryRepository';

function mapMainCategory(row: MainCategoryRow): MainCategory {
  return {
    id: row.id,
    name: row.name,
    imagePath: row.image_path,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SupabaseMainCategoryRepository implements MainCategoryRepository {
  constructor(private readonly supabase: SupabaseClient<Database>) {}

  async findAll(search?: string): Promise<MainCategory[]> {
    let query = this.supabase
      .from('main_categories')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true });

    const trimmedSearch = search?.trim();

    if (trimmedSearch) {
      query = query.ilike('name', `%${escapeLikePattern(trimmedSearch)}%`);
    }

    const { data, error, status } = await query;

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findAll',
          table: 'main_categories',
          query:
            'select * from main_categories ordered by sort_order, name (optional escaped name filter)',
          message: 'Main category list query failed',
        },
        error,
        status,
      );
    }

    return (data ?? []).map(mapMainCategory);
  }

  async findAllActive(): Promise<MainCategory[]> {
    // Public catalog query: filter is_active explicitly in SQL so an admin
    // session (whose RLS may allow reading inactive rows) cannot expose
    // inactive categories through the storefront.
    const { data, error, status } = await this.supabase
      .from('main_categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true })
      .order('id', { ascending: true });

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findAllActive',
          table: 'main_categories',
          query:
            'select * from main_categories where is_active = true ordered by sort_order, name, id',
          message: 'Active main category list query failed',
        },
        error,
        status,
      );
    }

    return (data ?? []).map(mapMainCategory);
  }

  async findActiveByIds(ids: readonly string[]): Promise<MainCategory[]> {
    const uniqueIds = [...new Set(ids)];

    if (uniqueIds.length === 0) {
      return [];
    }

    // Public batch query: explicit is_active filter independent of RLS so
    // cart and checkout flows never expose inactive main categories.
    const { data, error, status } = await this.supabase
      .from('main_categories')
      .select('*')
      .in('id', uniqueIds)
      .eq('is_active', true)
      .order('id', { ascending: true });

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findActiveByIds',
          table: 'main_categories',
          query:
            'select * from main_categories where id in (...) and is_active = true ordered by id',
          message: 'Active main category batch lookup failed',
        },
        error,
        status,
      );
    }

    return (data ?? []).map(mapMainCategory);
  }

  async findById(id: string): Promise<MainCategory | null> {
    const { data, error, status } = await this.supabase
      .from('main_categories')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findById',
          table: 'main_categories',
          query: 'select * from main_categories where id = $1',
          message: 'Main category lookup failed',
        },
        error,
        status,
      );
    }

    return data ? mapMainCategory(data) : null;
  }

  async findActiveById(id: string): Promise<MainCategory | null> {
    const { data, error, status } = await this.supabase
      .from('main_categories')
      .select('*')
      .eq('id', id)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findActiveById',
          table: 'main_categories',
          query:
            'select * from main_categories where id = $1 and is_active = true',
          message: 'Active main category lookup failed',
        },
        error,
        status,
      );
    }

    return data ? mapMainCategory(data) : null;
  }

  async create(input: NewMainCategory): Promise<MainCategory> {
    const { data, error, status } = await this.supabase
      .from('main_categories')
      .insert({
        name: input.name,
        image_path: input.imagePath,
        sort_order: input.sortOrder,
        is_active: input.isActive,
      })
      .select('*')
      .single();

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'create',
          table: 'main_categories',
          query: 'insert into main_categories returning *',
          message: 'Main category insert failed',
        },
        error,
        status,
      );
    }

    return mapMainCategory(data);
  }

  async update(id: string, changes: MainCategoryChanges): Promise<MainCategory | null> {
    const update: MainCategoryUpdate = {};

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
      .from('main_categories')
      .update(update)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'update',
          table: 'main_categories',
          query: 'update main_categories set ... where id = $1 returning *',
          message: 'Main category update failed',
        },
        error,
        status,
      );
    }

    return data ? mapMainCategory(data) : null;
  }

  async delete(id: string): Promise<boolean> {
    const { data, error, status } = await this.supabase
      .from('main_categories')
      .delete()
      .eq('id', id)
      .select('id')
      .maybeSingle();

    if (error) {
      if (error.code === '23503') {
        throw new MainCategoryInUseError();
      }

      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'delete',
          table: 'main_categories',
          query: 'delete from main_categories where id = $1 returning id',
          message: 'Main category delete failed',
        },
        error,
        status,
      );
    }

    return data !== null;
  }

  async countSubcategories(mainCategoryId: string): Promise<number> {
    const { count, error, status } = await this.supabase
      .from('subcategories')
      .select('id', { count: 'exact', head: true })
      .eq('main_category_id', mainCategoryId);

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'countSubcategories',
          table: 'subcategories',
          query:
            'select count(id) from subcategories where main_category_id = $1',
          message: 'Subcategory count failed',
        },
        error,
        status,
      );
    }

    return count ?? 0;
  }
}
