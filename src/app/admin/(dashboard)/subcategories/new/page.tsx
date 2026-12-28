import type { Metadata } from 'next';
import Link from 'next/link';
import { getListMainCategoriesUseCase } from '@/infrastructure/container';
import {
  ArrowLeftIcon,
  MainCategoriesIcon,
  PlusIcon,
} from '@/presentation/components/admin/icons';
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
    title: t.admin.metadata.newSubcategoryTitle,
    description: t.admin.metadata.newSubcategoryDescription,
  };
}

export const instant = false;

export default async function NewSubcategoryPage() {
  await requireAdminSession();
  const { t } = await getI18n();
  const copy = t.admin.subcategories.newPage;
  const sectionCopy = t.admin.subcategories;

  const listMainCategoriesUseCase = await getListMainCategoriesUseCase();
  const mainCategories = await listMainCategoriesUseCase.execute();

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
        description={copy.description}
      />

      {options.length === 0 ? (
        <section className="admin-card border-dashed px-6 py-14 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand-olive/10 text-brand-olive ring-1 ring-inset ring-brand-olive/15">
            <MainCategoriesIcon className="size-5" />
          </div>
          <h2 className="mt-4 text-lg font-semibold tracking-tight text-admin-ink">
            {sectionCopy.createFirstTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-admin-muted">
            {sectionCopy.createFirstDescription}
          </p>
          <Link
            href="/admin/main-categories/new"
            className="admin-button-primary mt-6 px-4"
          >
            <PlusIcon className="size-4" />
            {sectionCopy.createMainCategoryButton}
          </Link>
        </section>
      ) : (
        <SubcategoryForm
          mode="create"
          mainCategories={options}
          cancelHref="/admin/subcategories"
        />
      )}
    </div>
  );
}
