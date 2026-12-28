import type { StoreProfileRepository } from '@/domain/repositories/store-profile-repository';
import {
  normalizeStoreProfile,
  type StorefrontProfile,
} from './store-profile';

export class GetStoreProfileUseCase {
  constructor(private readonly repository: StoreProfileRepository) {}

  async execute(): Promise<StorefrontProfile> {
    const profile = await this.repository.findCurrent();
    return normalizeStoreProfile(profile);
  }
}
