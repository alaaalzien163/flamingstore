export class AdminEmailInUseError extends Error {
  constructor() {
    super('A Supabase Auth account already uses this email address.');
    this.name = 'AdminEmailInUseError';
  }
}
