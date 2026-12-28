import type { Subcategory } from '@/domain/entities/subcategory';
import type { SubcategoryRepository } from '@/domain/repositories/subcategory-repository';
import { logSubcategoryFailure } from './logging';
import { isValidUuid } from './validation';

export type ToggleSubcategoryStatusResult =
  | { readonly status: 'updated'; readonly subcategory: Subcategory }
  | { readonly status: 'not-found' }
  | { readonly status: 'save-failed' };

export class ToggleSubcategoryStatusUseCase {
  constructor(private readonly repository: SubcategoryRepository) {}

  async execute(input: {
    readonly id: string;
  }): Promise<ToggleSubcategoryStatusResult> {
    const rawId = input.id.trim();

    if (!isValidUuid(rawId)) {
      return { status: 'not-found' };
    }

    const id = rawId.toLowerCase();

    let existing: Subcategory | null;

    try {
      existing = await this.repository.findById(id);
    } catch (error) {
      logSubcategoryFailure(
        'Failed to load subcategory for status change',
        error,
      );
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

      return { status: 'updated', subcategory: updated };
    } catch (error) {
      logSubcategoryFailure('Subcategory status update failed', error);
      return { status: 'save-failed' };
    }
  }
}
