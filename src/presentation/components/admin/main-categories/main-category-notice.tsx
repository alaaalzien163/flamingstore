import { getDictionary } from '@/i18n/dictionary';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { AlertIcon, CheckCircleIcon } from '../icons';

export interface MainCategoryNoticeModel {
  readonly tone: 'success' | 'warning';
  readonly message: string;
}

function readNoticeKey(rawValue: string): keyof ReturnType<typeof getNoticeCopy> | null {
  switch (rawValue) {
    case 'created':
      return 'created';
    case 'updated':
      return 'updated';
    case 'updated-image-cleanup-warning':
      return 'updatedImageCleanupWarning';
    case 'activated':
      return 'activated';
    case 'deactivated':
      return 'deactivated';
    case 'deleted':
      return 'deleted';
    case 'deleted-image-cleanup-warning':
      return 'deletedImageCleanupWarning';
    default:
      return null;
  }
}

function getNoticeCopy(locale: Locale) {
  return getDictionary(locale).admin.mainCategories.notices;
}

export function getMainCategoryNotice(
  rawValue: string | string[] | undefined,
  locale: Locale = DEFAULT_LOCALE,
): MainCategoryNoticeModel | null {
  if (typeof rawValue !== 'string') {
    return null;
  }

  const key = readNoticeKey(rawValue);

  if (!key) {
    return null;
  }

  const isWarning =
    key === 'updatedImageCleanupWarning' || key === 'deletedImageCleanupWarning';

  return {
    tone: isWarning ? 'warning' : 'success',
    message: getNoticeCopy(locale)[key],
  };
}

interface MainCategoryNoticeProps {
  readonly notice: MainCategoryNoticeModel | null;
}

export function MainCategoryNotice({ notice }: MainCategoryNoticeProps) {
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
