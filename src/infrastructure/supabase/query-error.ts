/**
 * Context for a failed Supabase query. Keep this descriptive and static: never
 * put API keys, auth headers, cookies, or customer data in these fields.
 */
export interface SupabaseQueryContext {
  readonly repository: string;
  readonly operation: string;
  readonly table: string;
  readonly query: string;
  readonly message: string;
}

export type SupabaseFailureCategory =
  | 'network'
  | 'auth'
  | 'database'
  | 'unknown';

export interface SupabaseFailureInfo {
  readonly category: SupabaseFailureCategory;
  readonly code: string | null;
  readonly status: number | null;
}

interface SupabaseErrorRecord {
  readonly name?: unknown;
  readonly message?: unknown;
  readonly code?: unknown;
  readonly details?: unknown;
  readonly hint?: unknown;
  readonly status?: unknown;
  readonly statusCode?: unknown;
  readonly cause?: unknown;
  readonly errors?: unknown;
}

interface SafeCauseDescription {
  readonly name: string | null;
  readonly message: string | null;
  readonly code: string | null;
  readonly status: number | null;
}

const AUTH_ERROR_CODES = new Set(['PGRST301', 'PGRST302', 'PGRST303']);

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function classifyFailure(
  record: SupabaseErrorRecord,
  code: string | null,
  status: number | null,
): SupabaseFailureCategory {
  const name = asString(record.name) ?? '';
  const message = asString(record.message) ?? '';
  const normalized = `${name} ${message}`.toLowerCase();

  if (
    (code !== null && AUTH_ERROR_CODES.has(code)) ||
    status === 401 ||
    status === 403 ||
    /authsessionmissing|jwt|session|refresh token|access token|not authenticated/.test(
      normalized,
    )
  ) {
    // Table permission and RLS errors also use HTTP 401/403; those are
    // database/policy failures, not an expired session.
    if (code !== null && (code === '42501' || code.startsWith('42'))) {
      return 'database';
    }

    return 'auth';
  }

  if (
    status === 0 ||
    /fetch failed|network|econnreset|econnrefused|etimedout|enotfound|eai_again|und_err|timeout|aborted|socket|dns/.test(
      normalized,
    )
  ) {
    return 'network';
  }

  if (code !== null || (status !== null && status >= 400)) {
    return 'database';
  }

  return 'unknown';
}

/**
 * Summarizes a cause using only safe diagnostic fields. The raw cause object
 * may hold request headers or other internals, so it is never logged directly.
 */
function describeCause(cause: unknown): SafeCauseDescription | string | null {
  if (cause === undefined || cause === null) {
    return null;
  }

  if (typeof cause === 'string') {
    return cause;
  }

  if (typeof cause === 'object') {
    const record = cause as Record<string, unknown>;

    return {
      name: asString(record.name),
      message: asString(record.message),
      code: asString(record.code),
      status: asNumber(record.status) ?? asNumber(record.statusCode),
    };
  }

  return String(cause);
}

export class SupabaseQueryError extends Error {
  readonly category: SupabaseFailureCategory;
  readonly code: string | null;
  readonly status: number | null;

  constructor(
    message: string,
    options: {
      readonly cause: unknown;
      readonly category: SupabaseFailureCategory;
      readonly code: string | null;
      readonly status: number | null;
    },
  ) {
    super(message, { cause: options.cause });
    this.name = 'SupabaseQueryError';
    this.category = options.category;
    this.code = options.code;
    this.status = options.status;
  }
}

/**
 * Logs structured, non-sensitive Supabase error details and returns an Error
 * that keeps the original error as its cause instead of discarding it.
 */
export function createSupabaseQueryError(
  context: SupabaseQueryContext,
  error: unknown,
  responseStatus?: number,
): Error {
  const record: SupabaseErrorRecord =
    typeof error === 'object' && error !== null
      ? (error as SupabaseErrorRecord)
      : { message: String(error) };

  const name = asString(record.name);
  const message = asString(record.message);
  const code = asString(record.code);
  const details = asString(record.details);
  const hint = asString(record.hint);
  const status =
    asNumber(responseStatus) ??
    asNumber(record.status) ??
    asNumber(record.statusCode) ??
    null;
  const cause = describeCause(record.cause);
  const category = classifyFailure(record, code, status);

  const diagnostics = {
    source: 'supabase' as const,
    repository: context.repository,
    operation: context.operation,
    table: context.table,
    query: context.query,
    category,
    error: {
      name: name ?? 'SupabaseError',
      message: message ?? 'Unknown Supabase error',
      code,
      details,
      hint,
      status,
      cause,
    },
  };

  console.error(
    `${context.repository}.${context.operation} failed: ${context.message}`,
    JSON.stringify(diagnostics),
  );

  const detailsSuffix = [code, message].filter(Boolean).join(': ');
  const errorMessage = detailsSuffix
    ? `${context.message} (${detailsSuffix})`
    : context.message;

  return new SupabaseQueryError(errorMessage, {
    cause: error,
    category,
    code,
    status,
  });
}

/**
 * Extracts safe diagnostic fields from a query error or any nested cause chain
 * so the UI can choose an appropriate localized message without exposing
 * provider details.
 */
export function classifySupabaseError(error: unknown): SupabaseFailureInfo {
  let current: unknown = error;
  let code: string | null = null;
  let status: number | null = null;
  let category: SupabaseFailureCategory = 'unknown';

  for (let depth = 0; depth < 8 && current !== undefined && current !== null; depth += 1) {
    if (current instanceof SupabaseQueryError) {
      return {
        category: current.category,
        code: current.code,
        status: current.status,
      };
    }

    if (typeof current !== 'object') {
      break;
    }

    const record = current as SupabaseErrorRecord;
    const currentCode = asString(record.code);
    const currentStatus =
      asNumber(record.status) ?? asNumber(record.statusCode);
    const currentCategory = classifyFailure(record, currentCode, currentStatus);

    code ??= currentCode;
    status ??= currentStatus;

    if (category === 'unknown' && currentCategory !== 'unknown') {
      category = currentCategory;
    }

    if (record.cause !== undefined && record.cause !== null) {
      current = record.cause;
      continue;
    }

    if (Array.isArray(record.errors) && record.errors.length > 0) {
      current = record.errors[0];
      continue;
    }

    break;
  }

  return { category, code, status };
}
