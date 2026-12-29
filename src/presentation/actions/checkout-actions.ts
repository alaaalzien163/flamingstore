'use server';

import { redirect } from 'next/navigation';
import type { ValidateWhatsAppOrderResult } from '@/application/order/validate-whatsapp-order';
import { getValidateWhatsAppOrderUseCase } from '@/infrastructure/container';
import { getLocale } from '@/presentation/i18n/server';
import { getMessages } from '@/i18n/messages';
import { readFormField } from './action-form-data';
import type { CheckoutFormState } from './checkout-action-state';

function parseCartItems(rawCartItems: string): unknown {
  try {
    return JSON.parse(rawCartItems) as unknown;
  } catch {
    return null;
  }
}

/**
 * Secure WhatsApp order submission action.
 *
 * The client submits only product IDs, quantities, and customer form fields.
 * Product names, active status, parent categories, prices, currency, totals,
 * and the destination WhatsApp number are re-validated and recomputed on the
 * server before redirecting to the fixed https://wa.me host.
 */
export async function submitWhatsAppOrderAction(
  previousState: CheckoutFormState,
  formData: FormData,
): Promise<CheckoutFormState> {
  void previousState;

  const cartItems = parseCartItems(readFormField(formData, 'cartItems'));
  const locale = await getLocale();
  const messages = getMessages(locale).actions;
  let result: ValidateWhatsAppOrderResult;

  try {
    const useCase = await getValidateWhatsAppOrderUseCase();
    result = await useCase.execute({
      items: cartItems,
      customer: {
        fullName: readFormField(formData, 'fullName'),
        phoneNumber: readFormField(formData, 'phoneNumber'),
        deliveryArea: readFormField(formData, 'deliveryArea'),
        neighborhood: readFormField(formData, 'neighborhood'),
        address: readFormField(formData, 'address'),
        notes: readFormField(formData, 'notes'),
      },
      locale,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`Submit WhatsApp order action failed: ${message}`);
    return { status: 'error', message: messages.checkout.submitFailed };
  }

  if (result.status === 'valid') {
    // Intentionally outside the try/catch and never cleared from the cart:
    // the customer must still press Send inside WhatsApp, and may return.
    redirect(result.order.whatsappUrl);
  }

  if (result.status === 'invalid-customer') {
    return {
      status: 'error',
      message: result.message,
      fieldErrors: result.fieldErrors,
    };
  }

  if (result.status === 'unavailable-products') {
    return {
      status: 'error',
      message: result.message,
      unavailableProductIds: result.unavailableProductIds,
    };
  }

  return { status: 'error', message: result.message };
}
