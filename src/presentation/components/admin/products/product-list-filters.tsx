'use client';

import Link from 'next/link';
import { useState, type ChangeEvent } from 'react';
import { MAX_SEARCH_LENGTH } from '@/application/shared/validation';
import type { ProductListQuery } from '@/application/products/list-query';
import { useI18n } from '@/presentation/i18n/client';
import { SearchIcon } from '../icons';

export interface ProductFilterMainCategoryOption {
  readonly id: string;
  readonly name: string;
  readonly isActive: boolean;
}

export interface ProductFilterSubcategoryOption {
  readonly id: string;
  readonly mainCategoryId: string;
  readonly name: string;
  readonly isActive: boolean;
}

interface ProductListFiltersProps {
  readonly mainCategories: readonly ProductFilterMainCategoryOption[];
  readonly subcategories: readonly ProductFilterSubcategoryOption[];
  readonly query: ProductListQuery;
  readonly hasActiveFilters: boolean;
}

const FILTER_LABEL_CLASS =
  'mb-1.5 block text-xs font-semibold uppercase tracking-[0.1em] text-slate-500';

const SELECT_CLASS_NAME =
  'block w-full cursor-pointer rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-slate-950 shadow-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20';

export function ProductListFilters({
  mainCategories,
  subcategories,
  query,
  hasActiveFilters,
}: ProductListFiltersProps) {
  const { t } = useI18n();
  const copy = t.admin.products.filters;
  const productCopy = t.admin.products;
  const common = t.admin.common;
  const [mainCategoryId, setMainCategoryId] = useState(query.mainCategoryId);
  const [subcategoryId, setSubcategoryId] = useState(query.subcategoryId);

  const mainCategoryNamesById = new Map(
    mainCategories.map((category) => [category.id, category.name]),
  );

  const visibleSubcategories = mainCategoryId
    ? subcategories.filter(
        (subcategory) => subcategory.mainCategoryId === mainCategoryId,
      )
    : subcategories;

  function handleMainCategoryChange(event: ChangeEvent<HTMLSelectElement>) {
    setMainCategoryId(event.target.value);
    setSubcategoryId('');
  }

  return (
    <form
      method="get"
      action="/admin/products"
      role="search"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
    >
      <div className="sm:col-span-2">
        <label htmlFor="product-search" className={FILTER_LABEL_CLASS}>
          {copy.searchLabel}
        </label>
        <div className="relative">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
          />
          <input
            id="product-search"
            name="q"
            type="search"
            defaultValue={query.search}
            maxLength={MAX_SEARCH_LENGTH}
            placeholder={copy.searchPlaceholder}
            className="block w-full rounded-xl border border-stone-300 bg-white py-2.5 ps-9 pe-3 text-sm text-slate-950 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
          />
        </div>
      </div>

      <div>
        <label htmlFor="product-filter-category" className={FILTER_LABEL_CLASS}>
          {copy.mainCategoryLabel}
        </label>
        <select
          id="product-filter-category"
          name="mainCategoryId"
          value={mainCategoryId}
          onChange={handleMainCategoryChange}
          className={SELECT_CLASS_NAME}
        >
          <option value="">{copy.allMainCategories}</option>
          {mainCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
              {category.isActive ? '' : common.inactiveSuffix}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="product-filter-subcategory" className={FILTER_LABEL_CLASS}>
          {copy.subcategoryLabel}
        </label>
        <select
          id="product-filter-subcategory"
          name="subcategoryId"
          value={subcategoryId}
          onChange={(event) => setSubcategoryId(event.target.value)}
          className={SELECT_CLASS_NAME}
        >
          <option value="">{copy.allSubcategories}</option>
          {visibleSubcategories.map((subcategory) => {
            const parentName =
              mainCategoryNamesById.get(subcategory.mainCategoryId) ??
              copy.unknownMainCategory;

            return (
              <option key={subcategory.id} value={subcategory.id}>
                {mainCategoryId ? '' : `${parentName} — `}
                {subcategory.name}
                {subcategory.isActive ? '' : common.inactiveSuffix}
              </option>
            );
          })}
        </select>
      </div>

      <div>
        <label htmlFor="product-filter-status" className={FILTER_LABEL_CLASS}>
          {copy.statusLabel}
        </label>
        <select
          id="product-filter-status"
          name="status"
          defaultValue={query.status}
          className={SELECT_CLASS_NAME}
        >
          <option value="all">{copy.allStatuses}</option>
          <option value="active">{common.active}</option>
          <option value="inactive">{common.inactive}</option>
        </select>
      </div>

      <div>
        <label htmlFor="product-filter-sort" className={FILTER_LABEL_CLASS}>
          {copy.sortLabel}
        </label>
        <select
          id="product-filter-sort"
          name="sort"
          defaultValue={query.sort}
          className={SELECT_CLASS_NAME}
        >
          <option value="sort_order_asc">{productCopy.sortOrderAsc}</option>
          <option value="sort_order_desc">{productCopy.sortOrderDesc}</option>
          <option value="price_asc">{productCopy.priceAsc}</option>
          <option value="price_desc">{productCopy.priceDesc}</option>
        </select>
      </div>

      <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-2 lg:justify-end">
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
        >
          <SearchIcon className="size-4" />
          {copy.apply}
        </button>
        {hasActiveFilters ? (
          <Link
            href="/admin/products"
            className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-stone-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
          >
            {copy.clearAll}
          </Link>
        ) : null}
      </div>
    </form>
  );
}
