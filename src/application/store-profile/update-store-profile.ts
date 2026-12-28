import type { StoreProfile } from '@/domain/entities/store-profile';
import type { StoreProfileRepository } from '@/domain/repositories/store-profile-repository';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { logStoreProfileFailure } from './logging';
import type { StoreProfileImageStorage } from './ports/store-profile-image-storage';
import {
  validateStoreProfileInput,
  type StoreProfileFieldErrors,
  type StoreProfileImageInput,
} from './validation';

export interface UpdateStoreProfileInput {
  readonly storeName: string;
  readonly logo: StoreProfileImageInput | null;
  readonly removeLogo: boolean;
  readonly heroTitle: string;
  readonly heroDescription: string;
  readonly heroImage: StoreProfileImageInput | null;
  readonly removeHeroImage: boolean;
  readonly whatsappNumber: string;
  readonly instagramUrl: string;
  readonly facebookUrl: string;
  readonly currencyCode: string;
}

export type StoreImageCleanup = 'none' | 'removed' | 'failed';

export type UpdateStoreProfileResult =
  | {
      readonly status: 'updated';
      readonly profile: StoreProfile;
      readonly oldImageCleanup: StoreImageCleanup;
    }
  | {
      readonly status: 'invalid-input';
      readonly fieldErrors: StoreProfileFieldErrors;
    }
  | { readonly status: 'not-found'; readonly imageCleanup: StoreImageCleanup }
  | { readonly status: 'upload-failed'; readonly imageCleanup: StoreImageCleanup }
  | { readonly status: 'save-failed'; readonly imageCleanup: StoreImageCleanup };

/**
 * Updates the singleton store profile and its optional logo and hero images.
 *
 * Both new images are validated before any Storage write. If an upload or the
 * database update fails, newly uploaded objects are removed while the existing
 * database paths remain untouched. Previous images are removed only after the
 * database update succeeds, and cleanup failures never roll back a successful
 * save.
 */
export class UpdateStoreProfileUseCase {
  constructor(
    private readonly repository: StoreProfileRepository,
    private readonly imageStorage: StoreProfileImageStorage,
  ) {}

  async execute(
    input: UpdateStoreProfileInput,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<UpdateStoreProfileResult> {
    const validation = validateStoreProfileInput(input, locale);

    if (!validation.valid) {
      return { status: 'invalid-input', fieldErrors: validation.fieldErrors };
    }

    const {
      storeName,
      logo,
      removeLogo,
      heroTitle,
      heroDescription,
      heroImage,
      removeHeroImage,
      whatsappNumber,
      instagramUrl,
      facebookUrl,
      currencyCode,
    } = validation.value;

    let existing: StoreProfile | null;

    try {
      existing = await this.repository.findCurrent();
    } catch (error) {
      logStoreProfileFailure(
        'Failed to load store profile for update',
        error,
      );
      return { status: 'save-failed', imageCleanup: 'none' };
    }

    if (!existing) {
      return { status: 'not-found', imageCleanup: 'none' };
    }

    let uploadedLogoPath: string | null = null;

    if (logo) {
      try {
        uploadedLogoPath = await this.imageStorage.uploadStoreLogo(logo);
      } catch (error) {
        logStoreProfileFailure('Store logo upload failed', error);
        return { status: 'upload-failed', imageCleanup: 'none' };
      }
    }

    let uploadedHeroImagePath: string | null = null;

    if (heroImage) {
      try {
        uploadedHeroImagePath =
          await this.imageStorage.uploadStoreHeroImage(heroImage);
      } catch (error) {
        logStoreProfileFailure('Store hero image upload failed', error);
        const imageCleanup = await this.removeNewlyUploadedImages(
          uploadedLogoPath,
          null,
          'Failed to remove newly uploaded store logo after hero upload failure',
        );
        return { status: 'upload-failed', imageCleanup };
      }
    }

    const nextLogoPath =
      uploadedLogoPath ?? (removeLogo ? null : existing.logoPath);
    const nextHeroImagePath =
      uploadedHeroImagePath ??
      (removeHeroImage ? null : existing.heroImagePath);

    let updated: StoreProfile | null;

    try {
      updated = await this.repository.update(existing.id, {
        storeName,
        logoPath: nextLogoPath,
        heroTitle,
        heroDescription,
        heroImagePath: nextHeroImagePath,
        whatsappNumber,
        instagramUrl,
        facebookUrl,
        currencyCode,
      });
    } catch (error) {
      logStoreProfileFailure('Store profile update failed', error);
      const imageCleanup = await this.removeNewlyUploadedImages(
        uploadedLogoPath,
        uploadedHeroImagePath,
        'Failed to remove newly uploaded store profile image after update failure',
      );
      return { status: 'save-failed', imageCleanup };
    }

    if (!updated) {
      const imageCleanup = await this.removeNewlyUploadedImages(
        uploadedLogoPath,
        uploadedHeroImagePath,
        'Failed to remove newly uploaded store profile image after profile disappeared',
      );
      return { status: 'not-found', imageCleanup };
    }

    let removedOldImage = false;
    let failedOldCleanup = false;

    // Remove previous images only after the database update has succeeded.
    if (existing.logoPath && existing.logoPath !== updated.logoPath) {
      try {
        await this.imageStorage.removeStoreLogo(existing.logoPath);
        removedOldImage = true;
      } catch (error) {
        logStoreProfileFailure(
          'Failed to remove previous store logo after update',
          error,
        );
        failedOldCleanup = true;
      }
    }

    if (
      existing.heroImagePath &&
      existing.heroImagePath !== updated.heroImagePath
    ) {
      try {
        await this.imageStorage.removeStoreHeroImage(existing.heroImagePath);
        removedOldImage = true;
      } catch (error) {
        logStoreProfileFailure(
          'Failed to remove previous store hero image after update',
          error,
        );
        failedOldCleanup = true;
      }
    }

    const oldImageCleanup: StoreImageCleanup = failedOldCleanup
      ? 'failed'
      : removedOldImage
        ? 'removed'
        : 'none';

    return { status: 'updated', profile: updated, oldImageCleanup };
  }

  private async removeNewlyUploadedImages(
    logoPath: string | null,
    heroImagePath: string | null,
    failureContext: string,
  ): Promise<StoreImageCleanup> {
    let attemptedRemoval = false;
    let failedCleanup = false;

    if (logoPath) {
      attemptedRemoval = true;

      try {
        await this.imageStorage.removeStoreLogo(logoPath);
      } catch (error) {
        logStoreProfileFailure(failureContext, error);
        failedCleanup = true;
      }
    }

    if (heroImagePath) {
      attemptedRemoval = true;

      try {
        await this.imageStorage.removeStoreHeroImage(heroImagePath);
      } catch (error) {
        logStoreProfileFailure(failureContext, error);
        failedCleanup = true;
      }
    }

    if (!attemptedRemoval) {
      return 'none';
    }

    return failedCleanup ? 'failed' : 'removed';
  }
}
