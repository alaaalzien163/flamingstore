import { validateSubmittedCart } from '@/application/cart/cart';
import { resolveActiveProducts } from '@/application/cart/resolve-active-products';
import {
  addCents,
  multiplyCentsByQuantity,
  parsePriceToCents,
} from '@/application/order/money';
import {
  validateCustomerInfo,
  type CustomerFieldErrors,
  type CustomerInfoInput,
} from '@/application/order/validation';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
} from '@/application/order/whatsapp-message';
import { normalizePhoneNumber } from '@/application/shared/phone';
import { normalizeStoreProfile } from '@/application/storefront/store-profile';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';
import type {
  ValidatedOrderLine,
  ValidatedWhatsAppOrder,
} from '@/domain/entities/order';
import type { MainCategoryRepository } from '@/domain/repositories/main-category-repository';
import type { ProductRepository } from '@/domain/repositories/product-repository';
import type { StoreProfileRepository } from '@/domain/repositories/store-profile-repository';
import type { SubcategoryRepository } from '@/domain/repositories/subcategory-repository';

export interface ValidateWhatsAppOrderInput {
  readonly items: unknown;
  readonly customer: CustomerInfoInput;
  readonly locale?: Locale;
}

export type ValidateWhatsAppOrderResult =
  | { readonly status: 'valid'; readonly order: ValidatedWhatsAppOrder }
  | { readonly status: 'invalid-cart'; readonly message: string }
  | {
      readonly status: 'invalid-customer';
      readonly message: string;
      readonly fieldErrors: CustomerFieldErrors;
    }
  | {
      readonly status: 'unavailable-products';
      readonly message: string;
      readonly unavailableProductIds: readonly string[];
    }
  | { readonly status: 'store-unavailable'; readonly message: string }
  | { readonly status: 'invalid-product-data'; readonly message: string }
  | { readonly status: 'order-too-large'; readonly message: string }
  | { readonly status: 'message-too-long'; readonly message: string };

/**
 * Authoritative order validation for WhatsApp checkout.
 *
 * The client submits only product IDs, quantities, and customer form fields.
 * Product names, availability, prices, currency, totals, and the WhatsApp
 * destination are re-read from Supabase with explicit active filters and
 * computed on the server using integer cents. Active products whose price is
 * SQL NULL are preserved as price-on-request lines and are never converted to
 * zero or added to the numeric total.
 */
export class ValidateWhatsAppOrderUseCase {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly subcategoryRepository: SubcategoryRepository,
    private readonly mainCategoryRepository: MainCategoryRepository,
    private readonly storeProfileRepository: StoreProfileRepository,
  ) {}

  async execute(
    input: ValidateWhatsAppOrderInput,
  ): Promise<ValidateWhatsAppOrderResult> {
    const locale = input.locale ?? DEFAULT_LOCALE;
    const messages = getMessages(locale);
    const storeUnavailableMessage = messages.order.storeUnavailable;
    const unavailableProductsMessage = messages.order.unavailableProducts;
    const orderTooLargeMessage = messages.order.orderTooLarge;
    const cartResult = validateSubmittedCart(input.items, { locale });

    if (!cartResult.valid) {
      return { status: 'invalid-cart', message: cartResult.message };
    }

    const customerResult = validateCustomerInfo(input.customer, locale);

    if (!customerResult.valid) {
      return {
        status: 'invalid-customer',
        message: messages.customer.invalidInput,
        fieldErrors: customerResult.fieldErrors,
      };
    }

    const productIds = cartResult.items.map((item) => item.productId);
    const [catalog, profile] = await Promise.all([
      resolveActiveProducts(
        productIds,
        this.productRepository,
        this.subcategoryRepository,
        this.mainCategoryRepository,
      ),
      this.storeProfileRepository.findCurrent(),
    ]);

    if (!profile) {
      return { status: 'store-unavailable', message: storeUnavailableMessage };
    }

    if (!normalizePhoneNumber(profile.whatsappNumber)) {
      return { status: 'store-unavailable', message: storeUnavailableMessage };
    }

    if (catalog.unavailableProductIds.length > 0) {
      return {
        status: 'unavailable-products',
        message: unavailableProductsMessage,
        unavailableProductIds: catalog.unavailableProductIds,
      };
    }

    const lines: ValidatedOrderLine[] = [];
    let totalQuantity = 0;
    let totalCents = 0;

    for (const item of cartResult.items) {
      const product = catalog.availableProducts.get(item.productId);

      if (!product) {
        return {
          status: 'unavailable-products',
          message: unavailableProductsMessage,
          unavailableProductIds: [item.productId],
        };
      }

      let unitPriceCents: number | null = null;
      let lineSubtotalCents: number | null = null;

      if (product.price !== null) {
        unitPriceCents = parsePriceToCents(product.price);

        if (unitPriceCents === null) {
          return {
            status: 'invalid-product-data',
            message: messages.order.invalidProductData,
          };
        }

        lineSubtotalCents = multiplyCentsByQuantity(
          unitPriceCents,
          item.quantity,
        );

        if (lineSubtotalCents === null) {
          return {
            status: 'order-too-large',
            message: orderTooLargeMessage,
          };
        }

        const nextTotalCents = addCents(totalCents, lineSubtotalCents);

        if (nextTotalCents === null) {
          return {
            status: 'order-too-large',
            message: orderTooLargeMessage,
          };
        }

        totalCents = nextTotalCents;
      }

      totalQuantity += item.quantity;
      lines.push({
        productId: product.id.toLowerCase(),
        productName: product.name,
        quantity: item.quantity,
        unitPriceCents,
        lineSubtotalCents,
      });
    }

    if (lines.length === 0 || totalQuantity <= 0) {
      return { status: 'invalid-cart', message: messages.cart.empty };
    }

    const normalizedProfile = normalizeStoreProfile(profile);
    const message = buildWhatsAppOrderMessage({
      storeName: normalizedProfile.storeName,
      currencyCode: normalizedProfile.currencyCode,
      customer: customerResult.value,
      lines,
      totalCents,
      locale,
    });
    const urlResult = buildWhatsAppOrderUrl(profile.whatsappNumber, message);

    if (urlResult.status === 'invalid-number') {
      return { status: 'store-unavailable', message: storeUnavailableMessage };
    }

    if (urlResult.status === 'message-too-long') {
      return {
        status: 'message-too-long',
        message: messages.order.messageTooLong,
      };
    }

    return {
      status: 'valid',
      order: {
        storeName: normalizedProfile.storeName,
        currencyCode: normalizedProfile.currencyCode,
        customer: customerResult.value,
        lines,
        totalQuantity,
        totalCents,
        message,
        whatsappUrl: urlResult.url,
      },
    };
  }
}
