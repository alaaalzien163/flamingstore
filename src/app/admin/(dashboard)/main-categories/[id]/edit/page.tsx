import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { interpolate } from '@/i18n/format';
import { getGetMainCategoryUseCase } from '@/infrastructure/container';
import { getPublicStorageImageUrl } from '@/infrastructure/supabase/storage';
import { ArrowLeftIcon } from '@/presentation/components/admin/icons';
import { MainCategoryForm } from '@/presentation/components/admin/main-categories/main-category-form';
import { PageHeading } from '@/presentation/components/admin/page-heading';
import { getI18n } from '@/presentation/i18n/server';
import { requireAdminSession } from '@/presentation/server/require-admin';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.admin.metadata.editMainCategoryTitle,
    description: t.admin.metadata.editMainCategoryDescription,
  };
}

export const instant = false;

interface EditMainCategoryPageProps {
  readonly params: Promise<{ readonly id: string }>;
}

export default async function EditMainCategoryPage({
  params,
}: EditMainCategoryPageProps) {
  await requireAdminSession();
  const { t } = await getI18n();
  const copy = t.admin.mainCategories.editPage;

  const { id } = await params;
  const getCategoryUseCase = await getGetMainCategoryUseCase();
  const category = await getCategoryUseCase.execute({ id });

  if (!category) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <Link
        href="/admin/main-categories"
        className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-admin-muted transition hover:text-brand-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive focus-visible:ring-offset-2"
      >
        <ArrowLeftIcon className="size-4" />
        {copy.back}
      </Link>

      <PageHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={interpolate(copy.description, { name: category.name })}
      />

      <MainCategoryForm
        mode="edit"
        category={{
          id: category.id,
          name: category.name,
          sortOrder: category.sortOrder,
          isActive: category.isActive,
          imageUrl: getPublicStorageImageUrl(category.imagePath),
        }}
        cancelHref="/admin/main-categories"
      />
    </div>
  );
}
