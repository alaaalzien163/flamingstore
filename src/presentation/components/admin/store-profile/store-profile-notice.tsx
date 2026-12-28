import { getDictionary } from '@/i18n/dictionary';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { AlertIcon, CheckCircleIcon } from '../icons';

export interface StoreProfileNoticeModel {
  readonly tone: 'success' | 'warning';
  readonly message: string;
}

export function getStoreProfileNotice(
  rawValue: string | string[] | undefined,
  locale: Locale = DEFAULT_LOCALE,
): StoreProfileNoticeModel | null {
  if (typeof rawValue !== 'string') {
    return null;
  }

  const copy = getDictionary(locale).admin.storeProfile.notices;

  if (rawValue === 'updated') {
    return { tone: 'success', message: copy.updated };
  }

  if (rawValue === 'updated-image-cleanup-warning') {
    return { tone: 'warning', message: copy.updatedImageCleanupWarning };
  }

  return null;
}

interface StoreProfileNoticeProps {
  readonly notice: StoreProfileNoticeModel | null;
}

export function StoreProfileNotice({ notice }: StoreProfileNoticeProps) {
  if (!notice) {
    return null;
  }

  if (notice.tone === 'warning') {
    return (
      <div
        role="alert"
        className="admin-notice admin-notice-warning"
      >
        <AlertIcon className="mt-0.5 size-5 shrink-0 text-[#8a6a3d]" />
        <p>{notice.message}</p>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="admin-notice admin-notice-success"
    >
      <CheckCircleIcon className="mt-0.5 size-5 shrink-0 text-brand-olive" />
      <p>{notice.message}</p>
    </div>
  );
}
