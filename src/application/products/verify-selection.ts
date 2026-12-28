import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import type { SubcategoryRepository } from '@/domain/repositories/subcategory-repository';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';
import type { ProductFieldErrors } from './validation';

/**
 * Verifies that both selected catalog records exist and that the subcategory
 * belongs to the selected main category. Repository failures propagate so
 * callers can report a save failure without uploading an image.
 */
export async function verifyProductHierarchySelection(
  mainCategoryRepository: MainCategoryRepository,
  subcategoryRepository: SubcategoryRepository,
  mainCategoryId: string,
  subcategoryId: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<ProductFieldErrors> {
  const [mainCategory, subcategory] = await Promise.all([
    mainCategoryRepository.findById(mainCategoryId),
    subcategoryRepository.findById(subcategoryId),
  ]);

  const fieldErrors: ProductFieldErrors = {};
  const messages = getMessages(locale);

  if (!mainCategory) {
    fieldErrors.mainCategoryId = messages.product.mainCategoryMissing;
  }

  if (!subcategory) {
    fieldErrors.subcategoryId = messages.product.subcategoryMissing;
  } else if (subcategory.mainCategoryId !== mainCategoryId) {
    fieldErrors.subcategoryId = messages.product.subcategoryMismatch;
  }

  return fieldErrors;
}
