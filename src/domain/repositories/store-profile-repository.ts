import type {
  StoreProfile,
  StoreProfileChanges,
} from '@/domain/entities/store-profile';

/**
 * Repository port for the singleton store profile row shared by the public
 * storefront and the authenticated admin workspace.
 */
export interface StoreProfileRepository {
  /** Returns the current store profile row, or null when none is configured. */
  findCurrent(): Promise<StoreProfile | null>;
  /**
   * Updates the existing store profile row. Returns null when no row matched,
   * including when the authenticated admin policy denies the write.
   */
  update(id: string, changes: StoreProfileChanges): Promise<StoreProfile | null>;
}
