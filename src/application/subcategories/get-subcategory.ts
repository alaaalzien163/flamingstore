import type { Subcategory } from '@/domain/entities/subcategory';
import type { SubcategoryRepository } from '@/domain/repositories/subcategory-repository';
import { isValidUuid } from './validation';

export class GetSubcategoryUseCase {
  constructor(private readonly repository: SubcategoryRepository) {}

  async execute(input: { readonly id: string }): Promise<Subcategory | null> {
    const id = input.id.trim();

    if (!isValidUuid(id)) {
      return null;
    }

    return this.repository.findById(id.toLowerCase());
  }
}
