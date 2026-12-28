import type { MainCategory } from '@/domain/entities/main-category';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import { isValidUuid } from './validation';

export class GetMainCategoryUseCase {
  constructor(private readonly repository: MainCategoryRepository) {}

  async execute(input: { readonly id: string }): Promise<MainCategory | null> {
    const id = input.id.trim();

    if (!isValidUuid(id)) {
      return null;
    }

    return this.repository.findById(id);
  }
}
