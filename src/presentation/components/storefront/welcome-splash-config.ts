export const WELCOME_SPLASH_SESSION_KEY = 'flamingstore-splash-dismissed';

// Dismissals written by the previous splash implementation used a different
// key and value. Read it during migration so returning sessions stay clean.
export const WELCOME_SPLASH_LEGACY_SESSION_KEY =
  'flamingstore-welcome-splash-dismissed-v1';
