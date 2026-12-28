import { MAX_SEARCH_LENGTH, isValidUuid } from '@/application/shared/validation';
import type {
  SubcategorySortDirection,
  SubcategoryStatusFilter,
} from '@/domain/repositories/subcategory-repository';

export interface SubcategoryListQuery {
  readonly search: string;
  readonly mainCategoryId: string;
  readonly status: SubcategoryStatusFilter;
  readonly sort: SubcategorySortDirection;
}

export interface SubcategoryListQueryInput {
  readonly q?: string | string[];
  readonly mainCategoryId?: string | string[];
  readonly status?: string | string[];
  readonly sort?: string | string[];
}

function readSingle(value: string | string[] | undefined): string {
  return typeof value === 'string' ? value : '';
}

/**
 * Normalizes URL search parameters into a safe list query. Unknown values fall
 * back to the defaults so malformed filter URLs never reach the database.
 */
export function parseSubcategoryListQuery(
  input: SubcategoryListQueryInput,
): SubcategoryListQuery {
  const search = readSingle(input.q).trim().slice(0, MAX_SEARCH_LENGTH);

  const rawMainCategoryId = readSingle(input.mainCategoryId).trim().toLowerCase();
  const mainCategoryId = isValidUuid(rawMainCategoryId) ? rawMainCategoryId : '';

  const rawStatus = readSingle(input.status).trim().toLowerCase();
  const status: SubcategoryStatusFilter =
    rawStatus === 'active' || rawStatus === 'inactive' ? rawStatus : 'all';

  const sort: SubcategorySortDirection =
    readSingle(input.sort).trim().toLowerCase() === 'desc' ? 'desc' : 'asc';

  return { search, mainCategoryId, status, sort };
}

export function hasSearchOrFilters(query: SubcategoryListQuery): boolean {
  return (
    query.search.length > 0 ||
    query.mainCategoryId.length > 0 ||
    query.status !== 'all'
  );
}

export function hasActiveSubcategoryFilters(query: SubcategoryListQuery): boolean {
  return hasSearchOrFilters(query) || query.sort !== 'asc';
}
