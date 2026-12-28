import type { Product } from '@/domain/entities/product';
import type { ProductRepository } from '@/domain/repositories/product-repository';
import { isValidUuid } from './validation';

export class GetProductUseCase {
  constructor(private readonly repository: ProductRepository) {}

  async execute(input: { readonly id: string }): Promise<Product | null> {
    const id = input.id.trim();

    if (!isValidUuid(id)) {
      return null;
    }

    return this.repository.findById(id.toLowerCase());
  }
}
