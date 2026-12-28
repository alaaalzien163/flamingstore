/**
 * Escapes LIKE wildcard characters so a user's search text is matched
 * literally inside an ilike pattern.
 */
export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}
