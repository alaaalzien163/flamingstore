import { isValidUuid } from '@/application/shared/validation';
import type { Product } from '@/domain/entities/product';
import type { ProductRepository } from '@/domain/repositories/product-repository';

export class ListActiveProductsBySubcategoryUseCase {
  constructor(private readonly repository: ProductRepository) {}

  async execute(input: {
    readonly subcategoryId: string;
  }): Promise<Product[]> {
    const subcategoryId = input.subcategoryId.trim().toLowerCase();

    if (!isValidUuid(subcategoryId)) {
      return [];
    }

    return this.repository.findActiveBySubcategoryId(subcategoryId);
  }
}
