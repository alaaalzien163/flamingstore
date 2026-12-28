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
        className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-slate-600 transition hover:text-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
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
        <section className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-orange-50 text-orange-600 ring-1 ring-inset ring-orange-100">
            <MainCategoriesIcon className="size-5" />
          </div>
          <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">
            {sectionCopy.createFirstTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
            {sectionCopy.createFirstDescription}
          </p>
          <Link
            href="/admin/main-categories/new"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-orange-950/15 transition hover:from-orange-400 hover:to-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2"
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
