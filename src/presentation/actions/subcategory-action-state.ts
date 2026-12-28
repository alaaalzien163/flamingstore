import type { SubcategoryFieldErrors } from '@/application/subcategories/validation';

export interface SubcategoryFormState {
  readonly status: 'idle' | 'error';
  readonly message?: string;
  readonly fieldErrors?: SubcategoryFieldErrors;
}

export interface SubcategoryRowActionState {
  readonly status: 'idle' | 'error';
  readonly message?: string;
}
