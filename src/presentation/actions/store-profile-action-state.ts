import type { StoreProfileFieldErrors } from '@/application/store-profile/validation';

export interface StoreProfileFormState {
  readonly status: 'idle' | 'error';
  readonly message?: string;
  readonly fieldErrors?: StoreProfileFieldErrors;
}
