import { isValidUuid } from '@/application/shared/validation';
import type { Subcategory } from '@/domain/entities/subcategory';
import type { SubcategoryRepository } from '@/domain/repositories/subcategory-repository';

export class GetActiveSubcategoryUseCase {
  constructor(private readonly repository: SubcategoryRepository) {}

  async execute(input: { readonly id: string }): Promise<Subcategory | null> {
    const id = input.id.trim().toLowerCase();

    if (!isValidUuid(id)) {
      return null;
    }

    return this.repository.findActiveById(id);
  }
}
