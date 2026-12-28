'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { CreateProductResult } from '@/application/products/create-product';
import type { DeleteProductResult } from '@/application/products/delete-product';
import type { ToggleProductStatusResult } from '@/application/products/toggle-product-status';
import type { UpdateProductResult } from '@/application/products/update-product';
import {
  getCreateProductUseCase,
  getDeleteProductUseCase,
  getToggleProductStatusUseCase,
  getUpdateProductUseCase,
} from '@/infrastructure/container';
import { getLocale } from '@/presentation/i18n/server';
import { requireAdminSession } from '@/presentation/server/require-admin';
import { getMessages } from '@/i18n/messages';
import { readFormField, readImageFile } from './action-form-data';
import type {
  ProductFormState,
  ProductRowActionState,
} from './product-action-state';

function logUnexpectedActionError(context: string, error: unknown): void {
  const message = error instanceof Error ? error.message : 'Unknown error';
  console.error(`${context}: ${message}`);
}

function revalidateProductPaths(productId?: string): void {
  revalidatePath('/admin/products');
  revalidatePath('/admin/products/new');

  if (productId) {
    revalidatePath(`/admin/products/${productId}/edit`);
  }
}

function withCleanupWarning(
  message: string,
  imageCleanup: 'none' | 'removed' | 'failed',
  warning: string,
): string {
  return imageCleanup === 'failed' ? `${message} ${warning}` : message;
}

export async function createProductAction(
  previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  void previousState;
  await requireAdminSession();
  const locale = await getLocale();
  const messages = getMessages(locale).actions;

  let result: CreateProductResult;

  try {
    const image = await readImageFile(formData);
    const useCase = await getCreateProductUseCase();
    result = await useCase.execute(
      {
        mainCategoryId: readFormField(formData, 'mainCategoryId'),
        subcategoryId: readFormField(formData, 'subcategoryId'),
        name: readFormField(formData, 'name'),
        description: readFormField(formData, 'description'),
        price: readFormField(formData, 'price'),
        sortOrder: readFormField(formData, 'sortOrder'),
        isActive: readFormField(formData, 'isActive') === 'true',
        image,
      },
      locale,
    );
  } catch (error) {
    logUnexpectedActionError('Create product action failed', error);
    return { status: 'error', message: messages.product.saveFailed };
  }

  switch (result.status) {
    case 'created':
      revalidateProductPaths(result.product.id);
      redirect('/admin/products?notice=created');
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
          messages.product.saveFailed,
          result.imageCleanup,
          messages.imageCleanupWarning,
        ),
      };
  }
}

export async function updateProductAction(
  previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  void previousState;
  await requireAdminSession();
  const locale = await getLocale();
  const messages = getMessages(locale).actions;

  const id = readFormField(formData, 'id');
  let result: UpdateProductResult;

  try {
    const image = await readImageFile(formData);
    const useCase = await getUpdateProductUseCase();
    result = await useCase.execute(
      {
        id,
        mainCategoryId: readFormField(formData, 'mainCategoryId'),
        subcategoryId: readFormField(formData, 'subcategoryId'),
        name: readFormField(formData, 'name'),
        description: readFormField(formData, 'description'),
        price: readFormField(formData, 'price'),
        sortOrder: readFormField(formData, 'sortOrder'),
        isActive: readFormField(formData, 'isActive') === 'true',
        image,
      },
      locale,
    );
  } catch (error) {
    logUnexpectedActionError('Update product action failed', error);
    return { status: 'error', message: messages.product.saveFailed };
  }

  switch (result.status) {
    case 'updated':
      revalidateProductPaths(result.product.id);
      redirect(
        result.oldImageCleanup === 'failed'
          ? '/admin/products?notice=updated-image-cleanup-warning'
          : '/admin/products?notice=updated',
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
          messages.product.notFound,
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
          messages.product.saveFailed,
          result.imageCleanup,
          messages.imageCleanupWarning,
        ),
      };
  }
}

export async function toggleProductStatusAction(
  previousState: ProductRowActionState,
  formData: FormData,
): Promise<ProductRowActionState> {
  void previousState;
  await requireAdminSession();
  const locale = await getLocale();
  const messages = getMessages(locale).actions;

  const id = readFormField(formData, 'id');
  let result: ToggleProductStatusResult;

  try {
    const useCase = await getToggleProductStatusUseCase();
    result = await useCase.execute({ id });
  } catch (error) {
    logUnexpectedActionError('Toggle product status action failed', error);
    return { status: 'error', message: messages.product.statusFailed };
  }

  switch (result.status) {
    case 'updated':
      revalidateProductPaths(result.product.id);
      redirect(
        `/admin/products?notice=${
          result.product.isActive ? 'activated' : 'deactivated'
        }`,
      );
    case 'not-found':
      return {
        status: 'error',
        message: messages.product.notFoundRefresh,
      };
    case 'save-failed':
      return { status: 'error', message: messages.product.statusFailed };
  }
}

export async function deleteProductAction(
  previousState: ProductRowActionState,
  formData: FormData,
): Promise<ProductRowActionState> {
  void previousState;
  await requireAdminSession();
  const locale = await getLocale();
  const messages = getMessages(locale).actions;

  const id = readFormField(formData, 'id');
  let result: DeleteProductResult;

  try {
    const useCase = await getDeleteProductUseCase();
    result = await useCase.execute({ id });
  } catch (error) {
    logUnexpectedActionError('Delete product action failed', error);
    return { status: 'error', message: messages.product.deleteFailed };
  }

  switch (result.status) {
    case 'deleted':
      revalidateProductPaths(id.trim().toLowerCase());
      redirect(
        result.imageCleanup === 'failed'
          ? '/admin/products?notice=deleted-image-cleanup-warning'
          : '/admin/products?notice=deleted',
      );
    case 'not-found':
      return {
        status: 'error',
        message: messages.product.notFoundRefresh,
      };
    case 'unavailable':
      return { status: 'error', message: messages.product.deleteFailed };
  }
}
