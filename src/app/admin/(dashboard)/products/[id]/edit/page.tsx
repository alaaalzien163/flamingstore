import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { interpolate } from '@/i18n/format';
import {
  getGetProductUseCase,
  getListSubcategoriesUseCase,
} from '@/infrastructure/container';
import { getPublicStorageImageUrl } from '@/infrastructure/supabase/storage';
import { ArrowLeftIcon } from '@/presentation/components/admin/icons';
import { PageHeading } from '@/presentation/components/admin/page-heading';
import {
  ProductForm,
  type ProductMainCategoryOption,
  type ProductSubcategoryOption,
} from '@/presentation/components/admin/products/product-form';
import { getI18n } from '@/presentation/i18n/server';
import { requireAdminSession } from '@/presentation/server/require-admin';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.admin.metadata.editProductTitle,
    description: t.admin.metadata.editProductDescription,
  };
}

export const instant = false;

interface EditProductPageProps {
  readonly params: Promise<{ readonly id: string }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  await requireAdminSession();
  const { t } = await getI18n();
  const copy = t.admin.products.editPage;

  const { id } = await params;
  const getProductUseCase = await getGetProductUseCase();
  const listSubcategoriesUseCase = await getListSubcategoriesUseCase();

  const [product, { items: subcategories, mainCategories }] = await Promise.all([
    getProductUseCase.execute({ id }),
    listSubcategoriesUseCase.execute(),
  ]);

  if (!product) {
    notFound();
  }

  const mainCategoryOptions: ProductMainCategoryOption[] = mainCategories.map(
    (category) => ({
      id: category.id,
      name: category.name,
      isActive: category.isActive,
    }),
  );

  const subcategoryOptions: ProductSubcategoryOption[] = subcategories.map(
    (subcategory) => ({
      id: subcategory.id,
      mainCategoryId: subcategory.mainCategoryId,
      name: subcategory.name,
      isActive: subcategory.isActive,
    }),
  );

  const parentSubcategory = subcategories.find(
    (subcategory) => subcategory.id === product.subcategoryId,
  );
  const mainCategoryId = parentSubcategory?.mainCategoryId ?? '';

  return (
    <div className="space-y-8">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-admin-muted transition hover:text-brand-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive focus-visible:ring-offset-2"
      >
        <ArrowLeftIcon className="size-4" />
        {copy.back}
      </Link>

      <PageHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={interpolate(copy.description, { name: product.name })}
      />

      <ProductForm
        mode="edit"
        mainCategories={mainCategoryOptions}
        subcategories={subcategoryOptions}
        product={{
          id: product.id,
          mainCategoryId,
          subcategoryId: product.subcategoryId,
          name: product.name,
          description: product.description,
          price: product.price,
          sortOrder: product.sortOrder,
          isActive: product.isActive,
          images: product.images.map((image) => ({
            id: image.id,
            url: getPublicStorageImageUrl(image.storagePath),
            isPrimary: image.isPrimary,
          })),
        }}
        cancelHref="/admin/products"
      />
    </div>
  );
}
