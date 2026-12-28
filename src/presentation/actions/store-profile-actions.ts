'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type {
  StoreImageCleanup,
  UpdateStoreProfileResult,
} from '@/application/store-profile/update-store-profile';
import { getUpdateStoreProfileUseCase } from '@/infrastructure/container';
import { getLocale } from '@/presentation/i18n/server';
import { requireAdminSession } from '@/presentation/server/require-admin';
import { getMessages } from '@/i18n/messages';
import { readFormField, readImageFile } from './action-form-data';
import type { StoreProfileFormState } from './store-profile-action-state';

function logUnexpectedActionError(context: string, error: unknown): void {
  const message = error instanceof Error ? error.message : 'Unknown error';
  console.error(`${context}: ${message}`);
}

function withImageCleanupWarning(
  message: string,
  imageCleanup: StoreImageCleanup,
  warning: string,
): string {
  return imageCleanup === 'failed' ? `${message} ${warning}` : message;
}

function revalidateStoreProfilePaths(): void {
  revalidatePath('/admin/store-profile');

  // Refresh the homepage, the shared storefront layout (header, footer, and
  // nested routes), and every public route that renders profile values.
  revalidatePath('/');
  revalidatePath('/(storefront)', 'layout');
  revalidatePath('/(storefront)/categories/[categoryId]', 'page');
  revalidatePath('/(storefront)/subcategories/[subcategoryId]', 'page');
  revalidatePath('/cart');
  revalidatePath('/checkout');
}

export async function updateStoreProfileAction(
  previousState: StoreProfileFormState,
  formData: FormData,
): Promise<StoreProfileFormState> {
  void previousState;
  await requireAdminSession();
  const locale = await getLocale();
  const messages = getMessages(locale).actions;

  let result: UpdateStoreProfileResult;

  try {
    const logo = await readImageFile(formData, 'logo');
    const heroImage = await readImageFile(formData, 'heroImage');
    const useCase = await getUpdateStoreProfileUseCase();
    result = await useCase.execute(
      {
        storeName: readFormField(formData, 'storeName'),
        logo,
        removeLogo: readFormField(formData, 'removeLogo') === 'true',
        heroTitle: readFormField(formData, 'heroTitle'),
        heroDescription: readFormField(formData, 'heroDescription'),
        heroImage,
        removeHeroImage: readFormField(formData, 'removeHeroImage') === 'true',
        whatsappNumber: readFormField(formData, 'whatsappNumber'),
        instagramUrl: readFormField(formData, 'instagramUrl'),
        facebookUrl: readFormField(formData, 'facebookUrl'),
        currencyCode: readFormField(formData, 'currencyCode'),
      },
      locale,
    );
  } catch (error) {
    logUnexpectedActionError('Update store profile action failed', error);
    return { status: 'error', message: messages.storeProfile.saveFailed };
  }

  switch (result.status) {
    case 'updated':
      revalidateStoreProfilePaths();
      redirect(
        result.oldImageCleanup === 'failed'
          ? '/admin/store-profile?notice=updated-image-cleanup-warning'
          : '/admin/store-profile?notice=updated',
      );
    case 'invalid-input':
      return {
        status: 'error',
        message: messages.invalidInput,
        fieldErrors: result.fieldErrors,
      };
    case 'not-found':
      return {
        status: 'error',
        message: withImageCleanupWarning(
          messages.storeProfile.notFound,
          result.imageCleanup,
          messages.newImageCleanupWarning,
        ),
      };
    case 'upload-failed':
      return {
        status: 'error',
        message: withImageCleanupWarning(
          messages.imageUploadFailed,
          result.imageCleanup,
          messages.newImageCleanupWarning,
        ),
      };
    case 'save-failed':
      return {
        status: 'error',
        message: withImageCleanupWarning(
          messages.storeProfile.saveFailed,
          result.imageCleanup,
          messages.newImageCleanupWarning,
        ),
      };
  }
}
