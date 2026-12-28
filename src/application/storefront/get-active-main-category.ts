import { isValidUuid } from '@/application/shared/validation';
import type { MainCategory } from '@/domain/entities/main-category';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';

export class GetActiveMainCategoryUseCase {
  constructor(private readonly repository: MainCategoryRepository) {}

  async execute(input: { readonly id: string }): Promise<MainCategory | null> {
    const id = input.id.trim().toLowerCase();

    if (!isValidUuid(id)) {
      return null;
    }

    return this.repository.findActiveById(id);
  }
}
