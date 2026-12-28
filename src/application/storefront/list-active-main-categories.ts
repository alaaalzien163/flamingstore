import type { MainCategory } from '@/domain/entities/main-category';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';

export class ListActiveMainCategoriesUseCase {
  constructor(private readonly repository: MainCategoryRepository) {}

  async execute(): Promise<MainCategory[]> {
    return this.repository.findAllActive();
  }
}
