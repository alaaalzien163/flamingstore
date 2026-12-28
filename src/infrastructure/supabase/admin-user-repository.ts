import type { SupabaseClient } from '@supabase/supabase-js';
import type { AdminUser } from '@/domain/entities/admin-user';
import type { AdminUserRepository } from '@/domain/repositories/admin-user-repository';
import type { Database } from './database.types';
import { createSupabaseQueryError } from './query-error';

const REPOSITORY = 'SupabaseAdminUserRepository';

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

    if (!data) {
      return null;
    }

    return {
      userId: data.user_id,
      createdAt: data.created_at,
    };
  }
}
