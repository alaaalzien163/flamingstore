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

interface SupabaseErrorRecord {
  readonly name?: unknown;
  readonly message?: unknown;
  readonly code?: unknown;
  readonly details?: unknown;
  readonly hint?: unknown;
  readonly status?: unknown;
  readonly statusCode?: unknown;
  readonly cause?: unknown;
}

interface SafeCauseDescription {
  readonly name: string | null;
  readonly message: string | null;
  readonly code: string | null;
  readonly status: number | null;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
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

  const diagnostics = {
    source: 'supabase' as const,
    repository: context.repository,
    operation: context.operation,
    table: context.table,
    query: context.query,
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

  if (error instanceof Error) {
    return new Error(errorMessage, { cause: error });
  }

  return new Error(errorMessage, { cause: error });
}
