'use client';

import { useEffect, useRef, useState } from 'react';
import { interpolate } from '@/i18n/format';
import { getDictionary } from '@/i18n/dictionary';
import type { Locale } from '@/i18n/locales';
import { useCart } from './cart-provider';
import { CartIcon, CheckIcon } from './storefront-icons';

interface AddToCartButtonProps {
  readonly productId: string;
  readonly productName: string;
  readonly locale?: Locale;
}

interface ButtonFeedback {
  readonly kind: 'success' | 'warning';
  readonly message: string;
}

const FEEDBACK_RESET_MS = 2500;

export function AddToCartButton({
  productId,
  productName,
  locale = 'ar',
}: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [feedback, setFeedback] = useState<ButtonFeedback | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const t = getDictionary(locale).storefront.product;

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  function showFeedback(nextFeedback: ButtonFeedback) {
    setFeedback(nextFeedback);

    if (resetTimerRef.current !== null) {
      clearTimeout(resetTimerRef.current);
    }

    resetTimerRef.current = setTimeout(() => {
      setFeedback(null);
      resetTimerRef.current = null;
    }, FEEDBACK_RESET_MS);
  }

  function handleAddToCart() {
    const outcome = addItem(productId);

    switch (outcome) {
      case 'added':
        showFeedback({
          kind: 'success',
          message: interpolate(t.added, { name: productName }),
        });
        break;
      case 'incremented':
        showFeedback({
          kind: 'success',
          message: interpolate(t.incremented, { name: productName }),
        });
        break;
      case 'max-quantity':
        showFeedback({
          kind: 'warning',
          message: t.maxQuantity,
        });
        break;
      case 'limit-reached':
        showFeedback({
          kind: 'warning',
          message: t.limitReached,
        });
        break;
      case 'invalid-product':
        showFeedback({
          kind: 'warning',
          message: t.invalidProduct,
        });
        break;
    }
  }

  return (
    <div className="min-w-0 space-y-2">
      <button
        type="button"
        onClick={handleAddToCart}
        aria-label={interpolate(t.addToCartAria, { name: productName })}
        className="sf-button-primary w-full min-w-0 gap-1.5 px-2 py-2.5 text-xs sm:gap-2 sm:px-4 sm:text-sm"
      >
        <CartIcon className="size-3.5 shrink-0 sm:size-4" />
        <span className="min-w-0 text-center leading-tight">
          {t.addToCart}
        </span>
      </button>
      <div
        role="status"
        aria-live="polite"
        className="min-h-5 text-xs leading-5"
      >
        {feedback ? (
          <p
            className={
              feedback.kind === 'success'
                ? 'flex items-start gap-1.5 text-sf-success'
                : 'flex items-start gap-1.5 text-sf-warning'
            }
          >
            {feedback.kind === 'success' ? (
              <CheckIcon className="mt-0.5 size-3.5 shrink-0" />
            ) : null}
            <span className="break-words">{feedback.message}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
