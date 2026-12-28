import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeftIcon } from '@/presentation/components/admin/icons';
import { MainCategoryForm } from '@/presentation/components/admin/main-categories/main-category-form';
import { PageHeading } from '@/presentation/components/admin/page-heading';
import { getI18n } from '@/presentation/i18n/server';
import { requireAdminSession } from '@/presentation/server/require-admin';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.admin.metadata.newMainCategoryTitle,
    description: t.admin.metadata.newMainCategoryDescription,
  };
}

export const instant = false;

export default async function NewMainCategoryPage() {
  await requireAdminSession();
  const { t } = await getI18n();
  const copy = t.admin.mainCategories.newPage;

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
        description={copy.description}
      />

      <MainCategoryForm mode="create" cancelHref="/admin/main-categories" />
    </div>
  );
}
