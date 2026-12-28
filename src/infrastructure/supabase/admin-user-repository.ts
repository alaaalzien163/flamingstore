import type { SupabaseClient } from '@supabase/supabase-js';
import type { AdminUser } from '@/domain/entities/admin-user';
import type { AdminUserRepository } from '@/domain/repositories/admin-user-repository';
import type { Database } from './database.types';
import { createSupabaseQueryError } from './query-error';

const REPOSITORY = 'SupabaseAdminUserRepository';

function mapAdminUser(row: {
  readonly user_id: string;
  readonly created_at: string;
}): AdminUser {
  return {
    userId: row.user_id,
    createdAt: row.created_at,
  };
}

export class SupabaseAdminUserRepository implements AdminUserRepository {
  constructor(private readonly supabase: SupabaseClient<Database>) {}

  async findByUserId(userId: string): Promise<AdminUser | null> {
    const { data, error, status } = await this.supabase
      .from('admin_users')
      .select('user_id, created_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findByUserId',
          table: 'admin_users',
          query: 'select user_id, created_at from admin_users where user_id = $1',
          message: 'Admin user lookup failed',
        },
        error,
        status,
      );
    }

    return data ? mapAdminUser(data) : null;
  }

  async findAll(): Promise<AdminUser[]> {
    const { data, error, status } = await this.supabase
      .from('admin_users')
      .select('user_id, created_at')
      .order('created_at', { ascending: true })
      .order('user_id', { ascending: true });

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'findAll',
          table: 'admin_users',
          query:
            'select user_id, created_at from admin_users order by created_at, user_id',
          message: 'Admin user list failed',
        },
        error,
        status,
      );
    }

    return (data ?? []).map(mapAdminUser);
  }

  async create(input: { readonly userId: string }): Promise<AdminUser> {
    const { data, error, status } = await this.supabase
      .from('admin_users')
      .insert({ user_id: input.userId })
      .select('user_id, created_at')
      .single();

    if (error) {
      throw createSupabaseQueryError(
        {
          repository: REPOSITORY,
          operation: 'create',
          table: 'admin_users',
          query: 'insert into admin_users (user_id) values ($1) returning user_id, created_at',
          message: 'Admin user registration failed',
        },
        error,
        status,
      );
    }

    return mapAdminUser(data);
  }
}
