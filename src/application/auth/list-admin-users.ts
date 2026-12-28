import type { AdminUser } from '@/domain/entities/admin-user';
import type { AdminUserRepository } from '@/domain/repositories/admin-user-repository';

export class ListAdminUsersUseCase {
  constructor(private readonly adminUsers: AdminUserRepository) {}

  async execute(): Promise<AdminUser[]> {
    return this.adminUsers.findAll();
  }
}
