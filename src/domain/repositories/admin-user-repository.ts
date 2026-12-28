import type { AdminUser } from '@/domain/entities/admin-user';

/**
 * Port for managing the list of users allowed to access the admin console.
 * Authorization is granted only when the user's id exists in `admin_users`.
 */
export interface AdminUserRepository {
  findByUserId(userId: string): Promise<AdminUser | null>;
  findAll(): Promise<AdminUser[]>;
  create(input: { readonly userId: string }): Promise<AdminUser>;
}
