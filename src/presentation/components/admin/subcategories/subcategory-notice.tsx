import { getDictionary } from '@/i18n/dictionary';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { AlertIcon, CheckCircleIcon } from '../icons';

export interface SubcategoryNoticeModel {
  readonly tone: 'success' | 'warning';
  readonly message: string;
}

type NoticeKey =
  | 'created'
  | 'updated'
  | 'updatedImageCleanupWarning'
  | 'activated'
  | 'deactivated'
  | 'deleted'
  | 'deletedImageCleanupWarning';

function readNoticeKey(rawValue: string): NoticeKey | null {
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

export function getSubcategoryNotice(
  rawValue: string | string[] | undefined,
  locale: Locale = DEFAULT_LOCALE,
): SubcategoryNoticeModel | null {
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
    message: getDictionary(locale).admin.subcategories.notices[key],
  };
}

interface SubcategoryNoticeProps {
  readonly notice: SubcategoryNoticeModel | null;
}

export function SubcategoryNotice({ notice }: SubcategoryNoticeProps) {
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
