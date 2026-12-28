export interface AdminAccountFormState {
  readonly status: 'idle' | 'error';
  readonly message?: string;
  readonly fieldErrors?: {
    readonly email?: string;
    readonly password?: string;
  };
}
