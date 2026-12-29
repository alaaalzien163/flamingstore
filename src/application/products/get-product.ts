import type { ProductDetails } from '@/domain/entities/product';
import type { ProductRepository } from '@/domain/repositories/product-repository';
import { getEffectiveProductImages } from './image-cleanup';
import { isValidUuid } from './validation';

export class GetProductUseCase {
  constructor(private readonly repository: ProductRepository) {}

  async execute(input: { readonly id: string }): Promise<ProductDetails | null> {
    const id = input.id.trim();

    if (!isValidUuid(id)) {
      return null;
    }

    const product = await this.repository.findByIdWithImages(id.toLowerCase());

    if (!product) {
      return null;
    }

    return {
      ...product,
      images: getEffectiveProductImages(product, product.images),
    };
  }
}
