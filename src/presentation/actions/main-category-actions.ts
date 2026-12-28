'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type {
  CreateMainCategoryResult,
} from '@/application/main-categories/create-main-category';
import type {
  DeleteMainCategoryResult,
} from '@/application/main-categories/delete-main-category';
import type {
  ToggleMainCategoryStatusResult,
} from '@/application/main-categories/toggle-main-category-status';
import type {
  UpdateMainCategoryResult,
} from '@/application/main-categories/update-main-category';
import type { CategoryImageInput } from '@/application/main-categories/validation';
import {
  getCreateMainCategoryUseCase,
  getDeleteMainCategoryUseCase,
  getToggleMainCategoryStatusUseCase,
  getUpdateMainCategoryUseCase,
} from '@/infrastructure/container';
import { getLocale } from '@/presentation/i18n/server';
import { requireAdminSession } from '@/presentation/server/require-admin';
import { interpolate } from '@/i18n/format';
import { getMessages } from '@/i18n/messages';
import type {
  MainCategoryFormState,
  MainCategoryRowActionState,
} from './main-category-action-state';

function readFormField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}

async function readImageFile(formData: FormData): Promise<CategoryImageInput | null> {
  const value = formData.get('image');

  if (typeof value === 'string' || value === null || value.size === 0) {
    return null;
  }

  const bytes = new Uint8Array(await value.arrayBuffer());

  if (bytes.byteLength === 0) {
    return null;
  }

  return {
    bytes,
    declaredMimeType: value.type,
  };
}

function logUnexpectedActionError(context: string, error: unknown): void {
  const message = error instanceof Error ? error.message : 'Unknown error';
  console.error(`${context}: ${message}`);
}

function revalidateMainCategoryPaths(categoryId?: string): void {
  revalidatePath('/admin/main-categories');
  revalidatePath('/admin/main-categories/new');

  if (categoryId) {
    revalidatePath(`/admin/main-categories/${categoryId}/edit`);
  }
}

export async function createMainCategoryAction(
  previousState: MainCategoryFormState,
  formData: FormData,
): Promise<MainCategoryFormState> {
  void previousState;
  await requireAdminSession();
  const locale = await getLocale();
  const messages = getMessages(locale).actions;

  let result: CreateMainCategoryResult;

  try {
    const image = await readImageFile(formData);
    const useCase = await getCreateMainCategoryUseCase();
    result = await useCase.execute(
      {
        name: readFormField(formData, 'name'),
        sortOrder: readFormField(formData, 'sortOrder'),
        isActive: readFormField(formData, 'isActive') === 'true',
        image,
      },
      locale,
    );
  } catch (error) {
    logUnexpectedActionError('Create main category action failed', error);
    return { status: 'error', message: messages.category.saveFailed };
  }

  switch (result.status) {
    case 'created':
      revalidateMainCategoryPaths(result.category.id);
      redirect('/admin/main-categories?notice=created');
    case 'invalid-input':
      return {
        status: 'error',
        message: messages.invalidInput,
        fieldErrors: result.fieldErrors,
      };
    case 'upload-failed':
      return { status: 'error', message: messages.imageUploadFailed };
    case 'save-failed':
      return { status: 'error', message: messages.category.saveFailed };
  }
}

export async function updateMainCategoryAction(
  previousState: MainCategoryFormState,
  formData: FormData,
): Promise<MainCategoryFormState> {
  void previousState;
  await requireAdminSession();
  const locale = await getLocale();
  const messages = getMessages(locale).actions;

  const id = readFormField(formData, 'id');
  let result: UpdateMainCategoryResult;

  try {
    const image = await readImageFile(formData);
    const useCase = await getUpdateMainCategoryUseCase();
    result = await useCase.execute(
      {
        id,
        name: readFormField(formData, 'name'),
        sortOrder: readFormField(formData, 'sortOrder'),
        isActive: readFormField(formData, 'isActive') === 'true',
        image,
      },
      locale,
    );
  } catch (error) {
    logUnexpectedActionError('Update main category action failed', error);
    return { status: 'error', message: messages.category.saveFailed };
  }

  switch (result.status) {
    case 'updated':
      revalidateMainCategoryPaths(result.category.id);
      redirect(
        result.oldImageCleanup === 'failed'
          ? '/admin/main-categories?notice=updated-image-cleanup-warning'
          : '/admin/main-categories?notice=updated',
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
        message: messages.category.notFound,
      };
    case 'upload-failed':
      return { status: 'error', message: messages.imageUploadFailed };
    case 'save-failed':
      return { status: 'error', message: messages.category.saveFailed };
  }
}

export async function toggleMainCategoryStatusAction(
  previousState: MainCategoryRowActionState,
  formData: FormData,
): Promise<MainCategoryRowActionState> {
  void previousState;
  await requireAdminSession();
  const locale = await getLocale();
  const messages = getMessages(locale).actions;

  const id = readFormField(formData, 'id');
  let result: ToggleMainCategoryStatusResult;

  try {
    const useCase = await getToggleMainCategoryStatusUseCase();
    result = await useCase.execute({ id });
  } catch (error) {
    logUnexpectedActionError('Toggle main category status action failed', error);
    return { status: 'error', message: messages.category.statusFailed };
  }

  switch (result.status) {
    case 'updated':
      revalidateMainCategoryPaths(result.category.id);
      redirect(
        `/admin/main-categories?notice=${result.category.isActive ? 'activated' : 'deactivated'}`,
      );
    case 'not-found':
      return {
        status: 'error',
        message: messages.category.notFoundRefresh,
      };
    case 'save-failed':
      return { status: 'error', message: messages.category.statusFailed };
  }
}

export async function deleteMainCategoryAction(
  previousState: MainCategoryRowActionState,
  formData: FormData,
): Promise<MainCategoryRowActionState> {
  void previousState;
  await requireAdminSession();
  const locale = await getLocale();
  const messages = getMessages(locale).actions;

  const id = readFormField(formData, 'id');
  let result: DeleteMainCategoryResult;

  try {
    const useCase = await getDeleteMainCategoryUseCase();
    result = await useCase.execute({ id });
  } catch (error) {
    logUnexpectedActionError('Delete main category action failed', error);
    return { status: 'error', message: messages.category.deleteFailed };
  }

  switch (result.status) {
    case 'deleted':
      revalidateMainCategoryPaths(id);
      redirect(
        result.imageCleanup === 'failed'
          ? '/admin/main-categories?notice=deleted-image-cleanup-warning'
          : '/admin/main-categories?notice=deleted',
      );
    case 'has-subcategories': {
      const count = result.subcategoryCount;

      if (count !== null && count > 0) {
        return {
          status: 'error',
          message: interpolate(messages.category.deleteBlockedCount, {
            count,
          }),
        };
      }

      return {
        status: 'error',
        message: messages.category.deleteBlocked,
      };
    }
    case 'not-found':
      return {
        status: 'error',
        message: messages.category.notFoundRefresh,
      };
    case 'unavailable':
      return { status: 'error', message: messages.category.deleteFailed };
  }
}
