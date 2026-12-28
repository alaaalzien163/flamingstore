import type { Metadata } from 'next';
import Link from 'next/link';
import { getListSubcategoriesUseCase } from '@/infrastructure/container';
import {
  ArrowLeftIcon,
  MainCategoriesIcon,
  PlusIcon,
  SubcategoriesIcon,
} from '@/presentation/components/admin/icons';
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
    title: t.admin.metadata.newProductTitle,
    description: t.admin.metadata.newProductDescription,
  };
}

export const instant = false;

export default async function NewProductPage() {
  await requireAdminSession();
  const { t } = await getI18n();
  const copy = t.admin.products.newPage;
  const sectionCopy = t.admin.products;

  const listSubcategoriesUseCase = await getListSubcategoriesUseCase();
  const { items: subcategories, mainCategories } =
    await listSubcategoriesUseCase.execute();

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

  return (
    <div className="space-y-8">
      <Link
        href="/admin/products"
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

      {mainCategoryOptions.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-orange-50 text-orange-600 ring-1 ring-inset ring-orange-100">
            <MainCategoriesIcon className="size-5" />
          </div>
          <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">
            {sectionCopy.createMainCategoryTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
            {sectionCopy.createMainCategoryDescription}
          </p>
          <Link
            href="/admin/main-categories/new"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-orange-950/15 transition hover:from-orange-400 hover:to-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2"
          >
            <PlusIcon className="size-4" />
            {sectionCopy.createMainCategoryButton}
          </Link>
        </section>
      ) : subcategoryOptions.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-orange-50 text-orange-600 ring-1 ring-inset ring-orange-100">
            <SubcategoriesIcon className="size-5" />
          </div>
          <h2 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">
            {sectionCopy.createSubcategoryTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
            {sectionCopy.createSubcategoryDescription}
          </p>
          <Link
            href="/admin/subcategories/new"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-orange-950/15 transition hover:from-orange-400 hover:to-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2"
          >
            <PlusIcon className="size-4" />
            {sectionCopy.createSubcategoryButton}
          </Link>
        </section>
      ) : (
        <ProductForm
          mode="create"
          mainCategories={mainCategoryOptions}
          subcategories={subcategoryOptions}
          cancelHref="/admin/products"
        />
      )}
    </div>
  );
}
