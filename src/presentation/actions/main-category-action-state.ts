import type { MainCategoryFieldErrors } from '@/application/main-categories/validation';

export interface MainCategoryFormState {
  readonly status: 'idle' | 'error';
  readonly message?: string;
  readonly fieldErrors?: MainCategoryFieldErrors;
}

export interface MainCategoryRowActionState {
  readonly status: 'idle' | 'error';
  readonly message?: string;
}
