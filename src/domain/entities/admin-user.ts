/**
 * An administrator recognized by the FlamingStore back office.
 * Authorization is granted only when the user's id exists in `admin_users`.
 */
export interface AdminUser {
  readonly userId: string;
  readonly createdAt: string;
}
