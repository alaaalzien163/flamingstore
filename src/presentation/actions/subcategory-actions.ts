'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { CreateSubcategoryResult } from '@/application/subcategories/create-subcategory';
import type { DeleteSubcategoryResult } from '@/application/subcategories/delete-subcategory';
import type { ToggleSubcategoryStatusResult } from '@/application/subcategories/toggle-subcategory-status';
import type { UpdateSubcategoryResult } from '@/application/subcategories/update-subcategory';
import { isValidUuid } from '@/application/shared/validation';
import {
  getCreateSubcategoryUseCase,
  getDeleteSubcategoryUseCase,
  getToggleSubcategoryStatusUseCase,
  getUpdateSubcategoryUseCase,
} from '@/infrastructure/container';
import { getLocale } from '@/presentation/i18n/server';
import { requireAdminSession } from '@/presentation/server/require-admin';
import { interpolate } from '@/i18n/format';
import { getMessages } from '@/i18n/messages';
import { readFormField, readImageFile } from './action-form-data';
import type {
  SubcategoryFormState,
  SubcategoryRowActionState,
} from './subcategory-action-state';

function logUnexpectedActionError(context: string, error: unknown): void {
  const message = error instanceof Error ? error.message : 'Unknown error';
  console.error(`${context}: ${message}`);
}

function revalidateSubcategoryPaths(subcategoryId?: string): void {
  revalidatePath('/admin/subcategories');
  revalidatePath('/admin/subcategories/new');

  if (subcategoryId) {
    revalidatePath(`/admin/subcategories/${subcategoryId}/edit`);
  }
}

function withCleanupWarning(
  message: string,
  imageCleanup: 'none' | 'removed' | 'failed',
  warning: string,
): string {
  return imageCleanup === 'failed' ? `${message} ${warning}` : message;
}

export async function createSubcategoryAction(
  previousState: SubcategoryFormState,
  formData: FormData,
): Promise<SubcategoryFormState> {
  void previousState;
  await requireAdminSession();
  const locale = await getLocale();
  const messages = getMessages(locale).actions;

  let result: CreateSubcategoryResult;

  try {
    const image = await readImageFile(formData);
    const useCase = await getCreateSubcategoryUseCase();
    result = await useCase.execute(
      {
        mainCategoryId: readFormField(formData, 'mainCategoryId'),
        name: readFormField(formData, 'name'),
        sortOrder: readFormField(formData, 'sortOrder'),
        isActive: readFormField(formData, 'isActive') === 'true',
        image,
      },
      locale,
    );
  } catch (error) {
    logUnexpectedActionError('Create subcategory action failed', error);
    return { status: 'error', message: messages.subcategory.saveFailed };
  }

  switch (result.status) {
    case 'created':
      revalidateSubcategoryPaths(result.subcategory.id);
      redirect('/admin/subcategories?notice=created');
    case 'invalid-input':
      return {
        status: 'error',
        message: withCleanupWarning(
          messages.invalidInput,
          result.imageCleanup,
          messages.imageCleanupWarning,
        ),
        fieldErrors: result.fieldErrors,
      };
    case 'upload-failed':
      return { status: 'error', message: messages.imageUploadFailed };
    case 'save-failed':
      return {
        status: 'error',
        message: withCleanupWarning(
          messages.subcategory.saveFailed,
          result.imageCleanup,
          messages.imageCleanupWarning,
        ),
      };
  }
}

export async function updateSubcategoryAction(
  previousState: SubcategoryFormState,
  formData: FormData,
): Promise<SubcategoryFormState> {
  void previousState;
  await requireAdminSession();
  const locale = await getLocale();
  const messages = getMessages(locale).actions;

  const id = readFormField(formData, 'id');
  let result: UpdateSubcategoryResult;

  try {
    const image = await readImageFile(formData);
    const useCase = await getUpdateSubcategoryUseCase();
    result = await useCase.execute(
      {
        id,
        mainCategoryId: readFormField(formData, 'mainCategoryId'),
        name: readFormField(formData, 'name'),
        sortOrder: readFormField(formData, 'sortOrder'),
        isActive: readFormField(formData, 'isActive') === 'true',
        image,
      },
      locale,
    );
  } catch (error) {
    logUnexpectedActionError('Update subcategory action failed', error);
    return { status: 'error', message: messages.subcategory.saveFailed };
  }

  switch (result.status) {
    case 'updated':
      revalidateSubcategoryPaths(result.subcategory.id);
      redirect(
        result.oldImageCleanup === 'failed'
          ? '/admin/subcategories?notice=updated-image-cleanup-warning'
          : '/admin/subcategories?notice=updated',
      );
    case 'invalid-input':
      return {
        status: 'error',
        message: withCleanupWarning(
          messages.invalidInput,
          result.imageCleanup,
          messages.imageCleanupWarning,
        ),
        fieldErrors: result.fieldErrors,
      };
    case 'not-found':
      return {
        status: 'error',
        message: withCleanupWarning(
          messages.subcategory.notFound,
          result.imageCleanup,
          messages.imageCleanupWarning,
        ),
      };
    case 'upload-failed':
      return { status: 'error', message: messages.imageUploadFailed };
    case 'save-failed':
      return {
        status: 'error',
        message: withCleanupWarning(
          messages.subcategory.saveFailed,
          result.imageCleanup,
          messages.imageCleanupWarning,
        ),
      };
  }
}

export async function toggleSubcategoryStatusAction(
  previousState: SubcategoryRowActionState,
  formData: FormData,
): Promise<SubcategoryRowActionState> {
  void previousState;
  await requireAdminSession();
  const locale = await getLocale();
  const messages = getMessages(locale).actions;

  const id = readFormField(formData, 'id');
  let result: ToggleSubcategoryStatusResult;

  try {
    const useCase = await getToggleSubcategoryStatusUseCase();
    result = await useCase.execute({ id });
  } catch (error) {
    logUnexpectedActionError('Toggle subcategory status action failed', error);
    return { status: 'error', message: messages.subcategory.statusFailed };
  }

  switch (result.status) {
    case 'updated':
      revalidateSubcategoryPaths(result.subcategory.id);
      redirect(
        `/admin/subcategories?notice=${
          result.subcategory.isActive ? 'activated' : 'deactivated'
        }`,
      );
    case 'not-found':
      return {
        status: 'error',
        message: messages.subcategory.notFoundRefresh,
      };
    case 'save-failed':
      return { status: 'error', message: messages.subcategory.statusFailed };
  }
}

export async function deleteSubcategoryAction(
  previousState: SubcategoryRowActionState,
  formData: FormData,
): Promise<SubcategoryRowActionState> {
  void previousState;
  await requireAdminSession();
  const locale = await getLocale();
  const messages = getMessages(locale).actions;

  const id = readFormField(formData, 'id');
  let result: DeleteSubcategoryResult;

  try {
    const useCase = await getDeleteSubcategoryUseCase();
    result = await useCase.execute({ id });
  } catch (error) {
    logUnexpectedActionError('Delete subcategory action failed', error);
    return { status: 'error', message: messages.subcategory.deleteFailed };
  }

  switch (result.status) {
    case 'deleted':
      if (isValidUuid(id)) {
        revalidateSubcategoryPaths(id.trim().toLowerCase());
      } else {
        revalidateSubcategoryPaths();
      }
      redirect(
        result.imageCleanup === 'failed'
          ? '/admin/subcategories?notice=deleted-image-cleanup-warning'
          : '/admin/subcategories?notice=deleted',
      );
    case 'has-products': {
      const count = result.productCount;

      if (count !== null && count > 0) {
        return {
          status: 'error',
          message: interpolate(messages.subcategory.deleteBlockedCount, {
            count,
          }),
        };
      }

      return {
        status: 'error',
        message: messages.subcategory.deleteBlocked,
      };
    }
    case 'not-found':
      return {
        status: 'error',
        message: messages.subcategory.notFoundRefresh,
      };
    case 'unavailable':
      return { status: 'error', message: messages.subcategory.deleteFailed };
  }
}
