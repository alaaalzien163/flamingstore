import { defineLocaleDictionary } from '../types';

const ar = {
  language: {
    switcherLabel: 'تغيير اللغة',
    switching: 'جارٍ تغيير اللغة…',
    currentLanguage: 'اللغة الحالية',
    arabic: 'العربية',
    english: 'English',
  },
  actions: {
    save: 'حفظ',
    saving: 'جارٍ الحفظ…',
    cancel: 'إلغاء',
    edit: 'تعديل',
    delete: 'حذف',
    back: 'رجوع',
    retry: 'حاول مرة أخرى',
    remove: 'إزالة',
    confirm: 'تأكيد',
    close: 'إغلاق',
    search: 'بحث',
    clear: 'مسح',
    apply: 'تطبيق',
    viewAll: 'عرض الكل',
  },
  status: {
    active: 'نشط',
    inactive: 'غير نشط',
    unknown: 'غير معروف',
    loading: 'جارٍ التحميل…',
  },
} as const;

const en = {
  language: {
    switcherLabel: 'Change language',
    switching: 'Switching language…',
    currentLanguage: 'Current language',
    arabic: 'العربية',
    english: 'English',
  },
  actions: {
    save: 'Save',
    saving: 'Saving…',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    back: 'Back',
    retry: 'Try again',
    remove: 'Remove',
    confirm: 'Confirm',
    close: 'Close',
    search: 'Search',
    clear: 'Clear',
    apply: 'Apply',
    viewAll: 'View all',
  },
  status: {
    active: 'Active',
    inactive: 'Inactive',
    unknown: 'Unknown',
    loading: 'Loading…',
  },
} as const;

export const commonDictionary = defineLocaleDictionary<typeof ar>({ ar, en });
export type CommonDictionary = typeof commonDictionary.ar;
