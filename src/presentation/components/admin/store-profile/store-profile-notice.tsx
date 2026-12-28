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
        className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
      >
        <AlertIcon className="mt-0.5 size-5 shrink-0 text-amber-600" />
        <p>{notice.message}</p>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-900"
    >
      <CheckCircleIcon className="mt-0.5 size-5 shrink-0 text-emerald-600" />
      <p>{notice.message}</p>
    </div>
  );
}
