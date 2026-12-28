import type { Metadata } from 'next';
import Link from 'next/link';
import {
  getSupportedCurrencyCodes,
  normalizeCurrencyCode,
} from '@/application/storefront/store-profile';
import { formatWhatsAppNumberForForm } from '@/application/store-profile/validation';
import { getIntlLocale, type Locale } from '@/i18n/locales';
import { getGetStoreProfileForAdminUseCase } from '@/infrastructure/container';
import { getPublicStorageImageUrl } from '@/infrastructure/supabase/storage';
import { AlertIcon, ArrowRightIcon } from '@/presentation/components/admin/icons';
import { PageHeading } from '@/presentation/components/admin/page-heading';
import {
  StoreProfileForm,
  type StoreCurrencyOption,
} from '@/presentation/components/admin/store-profile/store-profile-form';
import {
  getStoreProfileNotice,
  StoreProfileNotice,
} from '@/presentation/components/admin/store-profile/store-profile-notice';
import { getI18n } from '@/presentation/i18n/server';
import { requireAdminSession } from '@/presentation/server/require-admin';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.admin.metadata.storeProfileTitle,
    description: t.admin.metadata.storeProfileDescription,
  };
}

export const instant = false;

interface StoreProfilePageProps {
  readonly searchParams: Promise<{
    readonly notice?: string | string[];
  }>;
}

const STOREFRONT_BUTTON_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2';

function buildCurrencyOptions(locale: Locale): readonly StoreCurrencyOption[] {
  let displayNames: Intl.DisplayNames | null = null;

  try {
    if (typeof Intl.DisplayNames === 'function') {
      displayNames = new Intl.DisplayNames([getIntlLocale(locale)], {
        type: 'currency',
      });
    }
  } catch {
    displayNames = null;
  }

  return getSupportedCurrencyCodes().map((code) => {
    let name = code;

    if (displayNames) {
      try {
        name = displayNames.of(code) ?? code;
      } catch {
        name = code;
      }
    }

    return { code, name };
  });
}

export default async function StoreProfilePage({
  searchParams,
}: StoreProfilePageProps) {
  await requireAdminSession();
  const { locale, t } = await getI18n();
  const copy = t.admin.storeProfile;

  const params = await searchParams;
  const notice = getStoreProfileNotice(params.notice, locale);
  const getProfileUseCase = await getGetStoreProfileForAdminUseCase();
  const profile = await getProfileUseCase.execute();

  if (!profile) {
    return (
      <div className="space-y-8">
        <PageHeading
          eyebrow={copy.eyebrow}
          title={copy.title}
          description={copy.description}
        />

        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800"
        >
          <AlertIcon className="mt-0.5 size-5 shrink-0 text-red-600" />
          <div>
            <p className="font-semibold">{copy.unavailableTitle}</p>
            <p className="mt-0.5">{copy.unavailableDescription}</p>
          </div>
        </div>
      </div>
    );
  }

  const currencyOptions = buildCurrencyOptions(locale);

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        description={copy.description}
        actions={
          <Link href="/" className={STOREFRONT_BUTTON_CLASS}>
            {copy.viewStorefront}
            <ArrowRightIcon className="size-4" />
          </Link>
        }
      />

      <StoreProfileNotice notice={notice} />

      <StoreProfileForm
        key={`${profile.updatedAt}-${typeof params.notice === 'string' ? params.notice : ''}`}
        profile={{
          storeName: profile.storeName,
          logoUrl: getPublicStorageImageUrl(profile.logoPath),
          heroTitle: profile.heroTitle ?? '',
          heroDescription: profile.heroDescription ?? '',
          heroImageUrl: getPublicStorageImageUrl(profile.heroImagePath),
          whatsappNumber: formatWhatsAppNumberForForm(profile.whatsappNumber),
          instagramUrl: profile.instagramUrl ?? '',
          facebookUrl: profile.facebookUrl ?? '',
          currencyCode: normalizeCurrencyCode(profile.currencyCode),
        }}
        currencies={currencyOptions}
      />
    </div>
  );
}
