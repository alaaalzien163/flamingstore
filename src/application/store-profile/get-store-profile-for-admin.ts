import type { StoreProfile } from '@/domain/entities/store-profile';
import type { StoreProfileRepository } from '@/domain/repositories/store-profile-repository';

/**
 * Loads the raw stored profile for the admin editor. Unlike the public
 * storefront read, this preserves empty hero fields and the stored contact
 * values so the admin can edit exactly what is saved.
 */
export class GetStoreProfileForAdminUseCase {
  constructor(private readonly repository: StoreProfileRepository) {}

  async execute(): Promise<StoreProfile | null> {
    return this.repository.findCurrent();
  }
}
