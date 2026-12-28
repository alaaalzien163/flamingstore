import { AdminAuthService } from '@/application/auth/admin-auth-service';
import { CreateAdminAccountUseCase } from '@/application/auth/create-admin-account';
import { ListAdminUsersUseCase } from '@/application/auth/list-admin-users';
import { LoadCartProductsUseCase } from '@/application/cart/load-cart-products';
import { CreateMainCategoryUseCase } from '@/application/main-categories/create-main-category';
import { DeleteMainCategoryUseCase } from '@/application/main-categories/delete-main-category';
import { GetMainCategoryUseCase } from '@/application/main-categories/get-main-category';
import { ListMainCategoriesUseCase } from '@/application/main-categories/list-main-categories';
import { ToggleMainCategoryStatusUseCase } from '@/application/main-categories/toggle-main-category-status';
import { UpdateMainCategoryUseCase } from '@/application/main-categories/update-main-category';
import { ValidateWhatsAppOrderUseCase } from '@/application/order/validate-whatsapp-order';
import { CreateProductUseCase } from '@/application/products/create-product';
import { DeleteProductUseCase } from '@/application/products/delete-product';
import { GetProductUseCase } from '@/application/products/get-product';
import { ListProductsUseCase } from '@/application/products/list-products';
import { ToggleProductStatusUseCase } from '@/application/products/toggle-product-status';
import { UpdateProductUseCase } from '@/application/products/update-product';
import { GetActiveMainCategoryUseCase } from '@/application/storefront/get-active-main-category';
import { GetActiveProductUseCase } from '@/application/storefront/get-active-product';
import { GetActiveSubcategoryUseCase } from '@/application/storefront/get-active-subcategory';
import { GetStoreProfileUseCase } from '@/application/storefront/get-store-profile';
import { ListActiveMainCategoriesUseCase } from '@/application/storefront/list-active-main-categories';
import { ListActiveProductsBySubcategoryUseCase } from '@/application/storefront/list-active-products-by-subcategory';
import { ListActiveSubcategoriesByParentUseCase } from '@/application/storefront/list-active-subcategories-by-parent';
import { GetStoreProfileForAdminUseCase } from '@/application/store-profile/get-store-profile-for-admin';
import { UpdateStoreProfileUseCase } from '@/application/store-profile/update-store-profile';
import { CreateSubcategoryUseCase } from '@/application/subcategories/create-subcategory';
import { DeleteSubcategoryUseCase } from '@/application/subcategories/delete-subcategory';
import { GetSubcategoryUseCase } from '@/application/subcategories/get-subcategory';
import { ListSubcategoriesUseCase } from '@/application/subcategories/list-subcategories';
import { ToggleSubcategoryStatusUseCase } from '@/application/subcategories/toggle-subcategory-status';
import { UpdateSubcategoryUseCase } from '@/application/subcategories/update-subcategory';
import { SupabaseAdminAccountGateway } from './supabase/admin-account-gateway';
import { SupabaseAdminUserRepository } from './supabase/admin-user-repository';
import { createSupabaseAdminClient } from './supabase/admin';
import { isSupabaseServiceRoleConfigured } from './config/env';
import { SupabaseAuthGateway } from './supabase/auth-gateway';
import { SupabaseMainCategoryRepository } from './supabase/main-category-repository';
import { SupabaseProductRepository } from './supabase/product-repository';
import { createServerSupabaseClient } from './supabase/server';
import { SupabaseStoreProfileRepository } from './supabase/store-profile-repository';
import {
  SupabaseMainCategoryImageStorage,
  SupabaseProductImageStorage,
  SupabaseStoreProfileImageStorage,
  SupabaseSubcategoryImageStorage,
} from './supabase/storage';
import { SupabaseSubcategoryRepository } from './supabase/subcategory-repository';

/**
 * Creates the admin authentication service for a single request.
 */
export async function getAdminAuthService(): Promise<AdminAuthService> {
  const supabase = await createServerSupabaseClient();

  return new AdminAuthService(
    new SupabaseAuthGateway(supabase),
    new SupabaseAdminUserRepository(supabase),
  );
}

/**
 * Creates the server-only admin account provisioning use case. Requires
 * SUPABASE_SERVICE_ROLE_KEY; callers must authorize the acting admin first.
 */
export async function getCreateAdminAccountUseCase(): Promise<CreateAdminAccountUseCase> {
  const supabase = createSupabaseAdminClient();

  return new CreateAdminAccountUseCase(
    new SupabaseAdminAccountGateway(supabase),
    new SupabaseAdminUserRepository(supabase),
  );
}

/**
 * Lists registered admin users. Uses the service role client when configured
 * (so the list is independent of RLS policies), otherwise falls back to the
 * signed-in admin's regular server client.
 */
export async function getListAdminUsersUseCase(): Promise<ListAdminUsersUseCase> {
  const supabase = isSupabaseServiceRoleConfigured()
    ? createSupabaseAdminClient()
    : await createServerSupabaseClient();

  return new ListAdminUsersUseCase(new SupabaseAdminUserRepository(supabase));
}

async function createMainCategoryContext() {
  const supabase = await createServerSupabaseClient();

  return {
    repository: new SupabaseMainCategoryRepository(supabase),
    imageStorage: new SupabaseMainCategoryImageStorage(supabase),
  };
}

export async function getListMainCategoriesUseCase(): Promise<ListMainCategoriesUseCase> {
  const { repository } = await createMainCategoryContext();
  return new ListMainCategoriesUseCase(repository);
}

export async function getGetMainCategoryUseCase(): Promise<GetMainCategoryUseCase> {
  const { repository } = await createMainCategoryContext();
  return new GetMainCategoryUseCase(repository);
}

export async function getCreateMainCategoryUseCase(): Promise<CreateMainCategoryUseCase> {
  const { repository, imageStorage } = await createMainCategoryContext();
  return new CreateMainCategoryUseCase(repository, imageStorage);
}

export async function getUpdateMainCategoryUseCase(): Promise<UpdateMainCategoryUseCase> {
  const { repository, imageStorage } = await createMainCategoryContext();
  return new UpdateMainCategoryUseCase(repository, imageStorage);
}

export async function getToggleMainCategoryStatusUseCase(): Promise<ToggleMainCategoryStatusUseCase> {
  const { repository } = await createMainCategoryContext();
  return new ToggleMainCategoryStatusUseCase(repository);
}

export async function getDeleteMainCategoryUseCase(): Promise<DeleteMainCategoryUseCase> {
  const { repository, imageStorage } = await createMainCategoryContext();
  return new DeleteMainCategoryUseCase(repository, imageStorage);
}

async function createSubcategoryContext() {
  const supabase = await createServerSupabaseClient();

  return {
    subcategoryRepository: new SupabaseSubcategoryRepository(supabase),
    mainCategoryRepository: new SupabaseMainCategoryRepository(supabase),
    imageStorage: new SupabaseSubcategoryImageStorage(supabase),
  };
}

export async function getListSubcategoriesUseCase(): Promise<ListSubcategoriesUseCase> {
  const { subcategoryRepository, mainCategoryRepository } =
    await createSubcategoryContext();

  return new ListSubcategoriesUseCase(
    subcategoryRepository,
    mainCategoryRepository,
  );
}

export async function getGetSubcategoryUseCase(): Promise<GetSubcategoryUseCase> {
  const { subcategoryRepository } = await createSubcategoryContext();
  return new GetSubcategoryUseCase(subcategoryRepository);
}

export async function getCreateSubcategoryUseCase(): Promise<CreateSubcategoryUseCase> {
  const { subcategoryRepository, mainCategoryRepository, imageStorage } =
    await createSubcategoryContext();

  return new CreateSubcategoryUseCase(
    subcategoryRepository,
    mainCategoryRepository,
    imageStorage,
  );
}

export async function getUpdateSubcategoryUseCase(): Promise<UpdateSubcategoryUseCase> {
  const { subcategoryRepository, mainCategoryRepository, imageStorage } =
    await createSubcategoryContext();

  return new UpdateSubcategoryUseCase(
    subcategoryRepository,
    mainCategoryRepository,
    imageStorage,
  );
}

export async function getToggleSubcategoryStatusUseCase(): Promise<ToggleSubcategoryStatusUseCase> {
  const { subcategoryRepository } = await createSubcategoryContext();
  return new ToggleSubcategoryStatusUseCase(subcategoryRepository);
}

export async function getDeleteSubcategoryUseCase(): Promise<DeleteSubcategoryUseCase> {
  const { subcategoryRepository, imageStorage } =
    await createSubcategoryContext();

  return new DeleteSubcategoryUseCase(subcategoryRepository, imageStorage);
}

async function createProductContext() {
  const supabase = await createServerSupabaseClient();

  return {
    productRepository: new SupabaseProductRepository(supabase),
    subcategoryRepository: new SupabaseSubcategoryRepository(supabase),
    mainCategoryRepository: new SupabaseMainCategoryRepository(supabase),
    imageStorage: new SupabaseProductImageStorage(supabase),
  };
}

export async function getListProductsUseCase(): Promise<ListProductsUseCase> {
  const { productRepository, subcategoryRepository, mainCategoryRepository } =
    await createProductContext();

  return new ListProductsUseCase(
    productRepository,
    subcategoryRepository,
    mainCategoryRepository,
  );
}

export async function getGetProductUseCase(): Promise<GetProductUseCase> {
  const { productRepository } = await createProductContext();
  return new GetProductUseCase(productRepository);
}

export async function getCreateProductUseCase(): Promise<CreateProductUseCase> {
  const {
    productRepository,
    mainCategoryRepository,
    subcategoryRepository,
    imageStorage,
  } = await createProductContext();

  return new CreateProductUseCase(
    productRepository,
    mainCategoryRepository,
    subcategoryRepository,
    imageStorage,
  );
}

export async function getUpdateProductUseCase(): Promise<UpdateProductUseCase> {
  const {
    productRepository,
    mainCategoryRepository,
    subcategoryRepository,
    imageStorage,
  } = await createProductContext();

  return new UpdateProductUseCase(
    productRepository,
    mainCategoryRepository,
    subcategoryRepository,
    imageStorage,
  );
}

export async function getToggleProductStatusUseCase(): Promise<ToggleProductStatusUseCase> {
  const { productRepository } = await createProductContext();
  return new ToggleProductStatusUseCase(productRepository);
}

export async function getDeleteProductUseCase(): Promise<DeleteProductUseCase> {
  const { productRepository, imageStorage } = await createProductContext();
  return new DeleteProductUseCase(productRepository, imageStorage);
}

async function createStorefrontContext() {
  const supabase = await createServerSupabaseClient();

  return {
    mainCategoryRepository: new SupabaseMainCategoryRepository(supabase),
    subcategoryRepository: new SupabaseSubcategoryRepository(supabase),
    productRepository: new SupabaseProductRepository(supabase),
    storeProfileRepository: new SupabaseStoreProfileRepository(supabase),
  };
}

export async function getGetStoreProfileUseCase(): Promise<GetStoreProfileUseCase> {
  const { storeProfileRepository } = await createStorefrontContext();
  return new GetStoreProfileUseCase(storeProfileRepository);
}

async function createStoreProfileContext() {
  const supabase = await createServerSupabaseClient();

  return {
    repository: new SupabaseStoreProfileRepository(supabase),
    imageStorage: new SupabaseStoreProfileImageStorage(supabase),
  };
}

export async function getGetStoreProfileForAdminUseCase(): Promise<GetStoreProfileForAdminUseCase> {
  const { repository } = await createStoreProfileContext();
  return new GetStoreProfileForAdminUseCase(repository);
}

export async function getUpdateStoreProfileUseCase(): Promise<UpdateStoreProfileUseCase> {
  const { repository, imageStorage } = await createStoreProfileContext();
  return new UpdateStoreProfileUseCase(repository, imageStorage);
}

export async function getListActiveMainCategoriesUseCase(): Promise<ListActiveMainCategoriesUseCase> {
  const { mainCategoryRepository } = await createStorefrontContext();
  return new ListActiveMainCategoriesUseCase(mainCategoryRepository);
}

export async function getGetActiveMainCategoryUseCase(): Promise<GetActiveMainCategoryUseCase> {
  const { mainCategoryRepository } = await createStorefrontContext();
  return new GetActiveMainCategoryUseCase(mainCategoryRepository);
}

export async function getListActiveSubcategoriesByParentUseCase(): Promise<ListActiveSubcategoriesByParentUseCase> {
  const { subcategoryRepository } = await createStorefrontContext();
  return new ListActiveSubcategoriesByParentUseCase(subcategoryRepository);
}

export async function getGetActiveSubcategoryUseCase(): Promise<GetActiveSubcategoryUseCase> {
  const { subcategoryRepository } = await createStorefrontContext();
  return new GetActiveSubcategoryUseCase(subcategoryRepository);
}

export async function getListActiveProductsBySubcategoryUseCase(): Promise<ListActiveProductsBySubcategoryUseCase> {
  const { productRepository } = await createStorefrontContext();
  return new ListActiveProductsBySubcategoryUseCase(productRepository);
}

export async function getGetActiveProductUseCase(): Promise<GetActiveProductUseCase> {
  const {
    productRepository,
    subcategoryRepository,
    mainCategoryRepository,
  } = await createStorefrontContext();

  return new GetActiveProductUseCase(
    productRepository,
    subcategoryRepository,
    mainCategoryRepository,
  );
}

export async function getLoadCartProductsUseCase(): Promise<LoadCartProductsUseCase> {
  const { productRepository, subcategoryRepository, mainCategoryRepository } =
    await createStorefrontContext();

  return new LoadCartProductsUseCase(
    productRepository,
    subcategoryRepository,
    mainCategoryRepository,
  );
}

export async function getValidateWhatsAppOrderUseCase(): Promise<ValidateWhatsAppOrderUseCase> {
  const {
    productRepository,
    subcategoryRepository,
    mainCategoryRepository,
    storeProfileRepository,
  } = await createStorefrontContext();

  return new ValidateWhatsAppOrderUseCase(
    productRepository,
    subcategoryRepository,
    mainCategoryRepository,
    storeProfileRepository,
  );
}
