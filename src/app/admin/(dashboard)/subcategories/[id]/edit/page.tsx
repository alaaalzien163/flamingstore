import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { interpolate } from '@/i18n/format';
import {
  getGetSubcategoryUseCase,
  getListMainCategoriesUseCase,
} from '@/infrastructure/container';
import { getPublicStorageImageUrl } from '@/infrastructure/supabase/storage';
import { ArrowLeftIcon } from '@/presentation/components/admin/icons';
import { PageHeading } from '@/presentation/components/admin/page-heading';
import {
  SubcategoryForm,
  type SubcategoryMainCategoryOption,
} from '@/presentation/components/admin/subcategories/subcategory-form';
import { getI18n } from '@/presentation/i18n/server';
import { requireAdminSession } from '@/presentation/server/require-admin';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.admin.metadata.editSubcategoryTitle,
    description: t.admin.metadata.editSubcategoryDescription,
  };
}

export const instant = false;

interface EditSubcategoryPageProps {
  readonly params: Promise<{ readonly id: string }>;
}

export default async function EditSubcategoryPage({
  params,
}: EditSubcategoryPageProps) {
  await requireAdminSession();
  const { t } = await getI18n();
  const copy = t.admin.subcategories.editPage;

  const { id } = await params;
  const getSubcategoryUseCase = await getGetSubcategoryUseCase();
  const listMainCategoriesUseCase = await getListMainCategoriesUseCase();

  const [subcategory, mainCategories] = await Promise.all([
    getSubcategoryUseCase.execute({ id }),
    listMainCategoriesUseCase.execute(),
  ]);

  if (!subcategory) {
    notFound();
  }

  const options: SubcategoryMainCategoryOption[] = mainCategories.map(
    (category) => ({
      id: category.id,
      name: category.name,
      isActive: category.isActive,
    }),
  );

  return (
    <div className="space-y-8">
      <Link
        href="/admin/subcategories"
        className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-admin-muted transition hover:text-brand-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive focus-visible:ring-offset-2"
      >
        <ArrowLeftIcon className="size-4" />
        {copy.back}
      </Link>

      <PageHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={interpolate(copy.description, { name: subcategory.name })}
      />

      <SubcategoryForm
        mode="edit"
        mainCategories={options}
        subcategory={{
          id: subcategory.id,
          mainCategoryId: subcategory.mainCategoryId,
          name: subcategory.name,
          sortOrder: subcategory.sortOrder,
          isActive: subcategory.isActive,
          imageUrl: getPublicStorageImageUrl(subcategory.imagePath),
        }}
        cancelHref="/admin/subcategories"
      />
    </div>
  );
}
