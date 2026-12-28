import { MAX_SEARCH_LENGTH, isValidUuid } from '@/application/shared/validation';
import type {
  ProductSortDirection,
  ProductSortField,
  ProductStatusFilter,
} from '@/domain/repositories/product-repository';

export const PRODUCT_LIST_SORT_VALUES = [
  'sort_order_asc',
  'sort_order_desc',
  'price_asc',
  'price_desc',
] as const;

export type ProductListSort = (typeof PRODUCT_LIST_SORT_VALUES)[number];

export const DEFAULT_PRODUCT_LIST_SORT: ProductListSort = 'sort_order_asc';

export interface ProductListQuery {
  readonly search: string;
  readonly mainCategoryId: string;
  readonly subcategoryId: string;
  readonly status: ProductStatusFilter;
  readonly sort: ProductListSort;
}

export interface ProductListQueryInput {
  readonly q?: string | string[];
  readonly mainCategoryId?: string | string[];
  readonly subcategoryId?: string | string[];
  readonly status?: string | string[];
  readonly sort?: string | string[];
}

export interface ProductListSortSpec {
  readonly sortBy: ProductSortField;
  readonly sortDirection: ProductSortDirection;
}

const SORT_SPECS: Readonly<Record<ProductListSort, ProductListSortSpec>> = {
  sort_order_asc: { sortBy: 'sort_order', sortDirection: 'asc' },
  sort_order_desc: { sortBy: 'sort_order', sortDirection: 'desc' },
  price_asc: { sortBy: 'price', sortDirection: 'asc' },
  price_desc: { sortBy: 'price', sortDirection: 'desc' },
};

function readSingle(value: string | string[] | undefined): string {
  return typeof value === 'string' ? value : '';
}

function isProductListSort(value: string): value is ProductListSort {
  return (PRODUCT_LIST_SORT_VALUES as readonly string[]).includes(value);
}

/**
 * Normalizes raw values into a safe list query. Unknown values fall back to
 * defaults so malformed filter URLs never reach the database.
 */
export function normalizeProductListQuery(input: {
  readonly search?: string;
  readonly mainCategoryId?: string;
  readonly subcategoryId?: string;
  readonly status?: string;
  readonly sort?: string;
}): ProductListQuery {
  const search = (input.search ?? '').trim().slice(0, MAX_SEARCH_LENGTH);

  const rawMainCategoryId = (input.mainCategoryId ?? '').trim().toLowerCase();
  const mainCategoryId = isValidUuid(rawMainCategoryId)
    ? rawMainCategoryId
    : '';

  const rawSubcategoryId = (input.subcategoryId ?? '').trim().toLowerCase();
  const subcategoryId = isValidUuid(rawSubcategoryId) ? rawSubcategoryId : '';

  const rawStatus = (input.status ?? '').trim().toLowerCase();
  const status: ProductStatusFilter =
    rawStatus === 'active' || rawStatus === 'inactive' ? rawStatus : 'all';

  const rawSort = (input.sort ?? '').trim().toLowerCase();
  const sort: ProductListSort = isProductListSort(rawSort)
    ? rawSort
    : DEFAULT_PRODUCT_LIST_SORT;

  return { search, mainCategoryId, subcategoryId, status, sort };
}

export function parseProductListQuery(
  input: ProductListQueryInput,
): ProductListQuery {
  return normalizeProductListQuery({
    search: readSingle(input.q),
    mainCategoryId: readSingle(input.mainCategoryId),
    subcategoryId: readSingle(input.subcategoryId),
    status: readSingle(input.status),
    sort: readSingle(input.sort),
  });
}

export function getProductListSortSpec(sort: ProductListSort): ProductListSortSpec {
  return SORT_SPECS[sort];
}

export function hasProductSearchOrFilters(query: ProductListQuery): boolean {
  return (
    query.search.length > 0 ||
    query.mainCategoryId.length > 0 ||
    query.subcategoryId.length > 0 ||
    query.status !== 'all'
  );
}

export function hasActiveProductFilters(query: ProductListQuery): boolean {
  return (
    hasProductSearchOrFilters(query) ||
    query.sort !== DEFAULT_PRODUCT_LIST_SORT
  );
}
