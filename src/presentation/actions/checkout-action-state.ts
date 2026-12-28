import type { CustomerFieldErrors } from '@/application/order/validation';

export type CheckoutFormState =
  | { readonly status: 'idle' }
  | {
      readonly status: 'error';
      readonly message: string;
      readonly fieldErrors?: CustomerFieldErrors;
      readonly unavailableProductIds?: readonly string[];
    };
