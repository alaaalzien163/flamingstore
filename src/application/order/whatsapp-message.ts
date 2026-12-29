import { formatCents } from '@/application/order/money';
import { normalizePhoneNumber } from '@/application/shared/phone';
import { formatNumber, interpolate } from '@/i18n/format';
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locales';
import { getMessages } from '@/i18n/messages';
import type {
  CustomerCheckoutInfo,
  ValidatedOrderLine,
} from '@/domain/entities/order';

/**
 * Upper bound for the final wa.me URL. If the generated message would exceed
 * this, order submission fails with a clear error instead of truncating any
 * order information.
 */
export const MAX_WHATSAPP_ORDER_URL_LENGTH = 4096;

export interface WhatsAppOrderMessageInput {
  readonly storeName: string;
  readonly currencyCode: string;
  readonly customer: CustomerCheckoutInfo;
  readonly lines: readonly ValidatedOrderLine[];
  readonly totalCents: number;
  readonly locale?: Locale;
}

export function buildWhatsAppOrderMessage({
  storeName,
  currencyCode,
  customer,
  lines,
  totalCents,
  locale = DEFAULT_LOCALE,
}: WhatsAppOrderMessageInput): string {
  const copy = getMessages(locale);
  const messages = copy.whatsapp;
  const localizedStoreName =
    locale === 'ar' ? storeName : storeName.toUpperCase();
  const header = interpolate(messages.header, { store: localizedStoreName });
  const customerLines = [
    interpolate(messages.name, { value: customer.fullName }),
    interpolate(messages.phone, { value: customer.phoneNumber }),
    interpolate(messages.deliveryArea, {
      value: copy.deliveryAreas[customer.deliveryArea],
    }),
    interpolate(messages.neighborhood, {
      value: customer.neighborhood,
    }),
  ];

  if (customer.address) {
    customerLines.push(
      interpolate(messages.address, { value: customer.address }),
    );
  }

  const orderLines = lines.map((line, index) => {
    const unitPrice =
      line.unitPriceCents === null
        ? messages.priceOnRequest
        : formatCents(line.unitPriceCents, currencyCode, 'code', locale);
    const subtotal =
      line.lineSubtotalCents === null
        ? messages.priceOnRequest
        : formatCents(line.lineSubtotalCents, currencyCode, 'code', locale);

    return [
      interpolate(messages.line, {
        index: formatNumber(index + 1, locale),
        product: line.productName,
      }),
      interpolate(messages.quantity, {
        value: formatNumber(line.quantity, locale),
      }),
      interpolate(messages.unitPrice, { value: unitPrice }),
      interpolate(messages.subtotal, { value: subtotal }),
    ].join('\n');
  });

  const hasPricedLines = lines.some((line) => line.unitPriceCents !== null);
  const hasRequestLines = lines.some((line) => line.unitPriceCents === null);

  let totalLine: string;

  if (!hasRequestLines) {
    totalLine = interpolate(messages.orderTotal, {
      value: formatCents(totalCents, currencyCode, 'code', locale),
    });
  } else if (!hasPricedLines) {
    totalLine = messages.orderTotalOnRequest;
  } else {
    totalLine = interpolate(messages.orderTotalPriced, {
      value: formatCents(totalCents, currencyCode, 'code', locale),
    });
  }

  const sections = [
    header,
    `${messages.customerInformation}\n${customerLines.join('\n')}`,
    `${messages.orderDetails}\n${orderLines.join('\n\n')}`,
    totalLine,
  ];

  if (hasRequestLines) {
    sections.push(messages.orderQuoteNote);
  }

  if (customer.notes) {
    sections.push(
      interpolate(messages.notes, { value: customer.notes }),
    );
  }

  return sections.join('\n\n');
}

export type WhatsAppOrderUrlResult =
  | { readonly status: 'ok'; readonly url: string }
  | { readonly status: 'invalid-number' }
  | { readonly status: 'message-too-long' };

/**
 * Builds a link on the fixed https://wa.me host with an encoded order
 * message. The destination number is validated to digits only and never comes
 * from client input.
 */
export function buildWhatsAppOrderUrl(
  rawWhatsAppNumber: string | null | undefined,
  message: string,
): WhatsAppOrderUrlResult {
  const digits = normalizePhoneNumber(rawWhatsAppNumber);

  if (!digits) {
    return { status: 'invalid-number' };
  }

  const url = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;

  if (url.length > MAX_WHATSAPP_ORDER_URL_LENGTH) {
    return { status: 'message-too-long' };
  }

  try {
    const parsed = new URL(url);

    if (parsed.protocol !== 'https:' || parsed.hostname !== 'wa.me') {
      return { status: 'invalid-number' };
    }
  } catch {
    return { status: 'invalid-number' };
  }

  return { status: 'ok', url };
}
