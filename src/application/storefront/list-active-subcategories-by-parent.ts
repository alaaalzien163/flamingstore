import { isValidUuid } from '@/application/shared/validation';
import type { Subcategory } from '@/domain/entities/subcategory';
import type { SubcategoryRepository } from '@/domain/repositories/subcategory-repository';

export class ListActiveSubcategoriesByParentUseCase {
  constructor(private readonly repository: SubcategoryRepository) {}

  async execute(input: {
    readonly mainCategoryId: string;
  }): Promise<Subcategory[]> {
    const mainCategoryId = input.mainCategoryId.trim().toLowerCase();

    if (!isValidUuid(mainCategoryId)) {
      return [];
    }

    return this.repository.findActiveByMainCategoryId(mainCategoryId);
  }
}
