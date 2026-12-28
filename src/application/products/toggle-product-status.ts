import type { Product } from '@/domain/entities/product';
import type { ProductRepository } from '@/domain/repositories/product-repository';
import { logProductFailure } from './logging';
import { isValidUuid } from './validation';

export type ToggleProductStatusResult =
  | { readonly status: 'updated'; readonly product: Product }
  | { readonly status: 'not-found' }
  | { readonly status: 'save-failed' };

export class ToggleProductStatusUseCase {
  constructor(private readonly repository: ProductRepository) {}

  async execute(input: {
    readonly id: string;
  }): Promise<ToggleProductStatusResult> {
    const rawId = input.id.trim();

    if (!isValidUuid(rawId)) {
      return { status: 'not-found' };
    }

    const id = rawId.toLowerCase();

    let existing: Product | null;

    try {
      existing = await this.repository.findById(id);
    } catch (error) {
      logProductFailure('Failed to load product for status change', error);
      return { status: 'save-failed' };
    }

    if (!existing) {
      return { status: 'not-found' };
    }

    try {
      const updated = await this.repository.update(id, {
        isActive: !existing.isActive,
      });

      if (!updated) {
        return { status: 'not-found' };
      }

      return { status: 'updated', product: updated };
    } catch (error) {
      logProductFailure('Product status update failed', error);
      return { status: 'save-failed' };
    }
  }
}
