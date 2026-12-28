import type { AdminUser } from '@/domain/entities/admin-user';

/**
 * Port for checking whether an authenticated user is a registered administrator.
 */
export interface AdminUserRepository {
  findByUserId(userId: string): Promise<AdminUser | null>;
}
