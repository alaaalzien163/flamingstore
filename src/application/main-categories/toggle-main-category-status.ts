import type { MainCategory } from '@/domain/entities/main-category';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import { logCategoryFailure } from './logging';
import { isValidUuid } from './validation';

export type ToggleMainCategoryStatusResult =
  | { readonly status: 'updated'; readonly category: MainCategory }
  | { readonly status: 'not-found' }
  | { readonly status: 'save-failed' };

export class ToggleMainCategoryStatusUseCase {
  constructor(private readonly repository: MainCategoryRepository) {}

  async execute(input: { readonly id: string }): Promise<ToggleMainCategoryStatusResult> {
    const id = input.id.trim();

    if (!isValidUuid(id)) {
      return { status: 'not-found' };
    }

    let existing: MainCategory | null;

    try {
      existing = await this.repository.findById(id);
    } catch (error) {
      logCategoryFailure('Failed to load main category for status change', error);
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

      return { status: 'updated', category: updated };
    } catch (error) {
      logCategoryFailure('Main category status update failed', error);
      return { status: 'save-failed' };
    }
  }
}
