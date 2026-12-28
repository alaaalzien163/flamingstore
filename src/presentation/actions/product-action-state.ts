import type { ProductFieldErrors } from '@/application/products/validation';

export interface ProductFormState {
  readonly status: 'idle' | 'error';
  readonly message?: string;
  readonly fieldErrors?: ProductFieldErrors;
}

export interface ProductRowActionState {
  readonly status: 'idle' | 'error';
  readonly message?: string;
}
