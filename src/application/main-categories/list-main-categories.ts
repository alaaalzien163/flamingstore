import type { MainCategory } from '@/domain/entities/main-category';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import { MAX_SEARCH_LENGTH } from './validation';

export class ListMainCategoriesUseCase {
  constructor(private readonly repository: MainCategoryRepository) {}

  async execute(input?: { readonly search?: string }): Promise<MainCategory[]> {
    const search = input?.search?.trim().slice(0, MAX_SEARCH_LENGTH) ?? '';
    return this.repository.findAll(search || undefined);
  }
}
