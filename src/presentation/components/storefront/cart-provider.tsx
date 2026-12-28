'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  addItemToCart,
  getTotalCartQuantity,
  normalizeStoredCart,
  removeCartItem,
  setCartItemQuantity,
  type AddItemOutcome,
} from '@/application/cart/cart';
import type { CartItem } from '@/domain/entities/cart';

export const CART_STORAGE_KEY = 'flamingstore-cart-v1';

interface CartSnapshot {
  readonly hydrated: boolean;
  readonly items: readonly CartItem[];
}

const SERVER_SNAPSHOT: CartSnapshot = { hydrated: false, items: [] };

function readStoredItems(): CartItem[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const rawValue = window.localStorage.getItem(CART_STORAGE_KEY);

    if (!rawValue) {
      return [];
    }

    return normalizeStoredCart(JSON.parse(rawValue) as unknown);
  } catch {
    return [];
  }
}

/**
 * Persists only product references and quantities. Prices, names, and totals
 * are never written to browser storage.
 */
function writeStoredItems(items: readonly CartItem[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    if (items.length === 0) {
      window.localStorage.removeItem(CART_STORAGE_KEY);
      return;
    }

    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(
        items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      ),
    );
  } catch {
    // Storage may be unavailable (private mode, quota, blocked cookies). The
    // cart still works in memory for the current page session.
  }
}

function areCartItemsEqual(
  first: readonly CartItem[],
  second: readonly CartItem[],
): boolean {
  if (first.length !== second.length) {
    return false;
  }

  return first.every(
    (item, index) =>
      item.productId === second[index].productId &&
      item.quantity === second[index].quantity,
  );
}

interface CartStore {
  readonly subscribe: (listener: () => void) => () => void;
  readonly getSnapshot: () => CartSnapshot;
  readonly getServerSnapshot: () => CartSnapshot;
  readonly hydrate: () => void;
  readonly addItem: (productId: string) => AddItemOutcome;
  readonly setQuantity: (productId: string, quantity: number) => void;
  readonly removeItem: (productId: string) => void;
  readonly clear: () => void;
}

function createCartStore(): CartStore {
  let snapshot: CartSnapshot = SERVER_SNAPSHOT;
  const listeners = new Set<() => void>();
  let storageListenerAttached = false;

  function emit(): void {
    for (const listener of listeners) {
      listener();
    }
  }

  function commit(items: readonly CartItem[]): void {
    snapshot = { hydrated: true, items };
    writeStoredItems(items);
    emit();
  }

  function hydrate(): void {
    if (snapshot.hydrated) {
      return;
    }

    snapshot = { hydrated: true, items: readStoredItems() };
    emit();
  }

  function ensureHydrated(): void {
    if (!snapshot.hydrated) {
      // Load existing stored items before applying a mutation so a click that
      // happens before hydration cannot discard the persisted cart.
      snapshot = { hydrated: true, items: readStoredItems() };
    }
  }

  function parseStorageEvent(event: StorageEvent): void {
    if (event.key !== null && event.key !== CART_STORAGE_KEY) {
      return;
    }

    if (!snapshot.hydrated) {
      return;
    }

    snapshot = { hydrated: true, items: readStoredItems() };
    emit();
  }

  const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener);

    if (!storageListenerAttached && typeof window !== 'undefined') {
      window.addEventListener('storage', parseStorageEvent);
      storageListenerAttached = true;
    }

    return () => {
      listeners.delete(listener);

      if (
        listeners.size === 0 &&
        storageListenerAttached &&
        typeof window !== 'undefined'
      ) {
        window.removeEventListener('storage', parseStorageEvent);
        storageListenerAttached = false;
      }
    };
  };

  const getSnapshot = (): CartSnapshot => snapshot;
  const getServerSnapshot = (): CartSnapshot => SERVER_SNAPSHOT;

  const addItem = (productId: string): AddItemOutcome => {
    ensureHydrated();
    const result = addItemToCart(snapshot.items, productId, 1);

    if (result.outcome === 'added' || result.outcome === 'incremented') {
      commit(result.items);
    }

    return result.outcome;
  };

  const setQuantity = (productId: string, quantity: number): void => {
    ensureHydrated();
    const nextItems = setCartItemQuantity(snapshot.items, productId, quantity);

    if (areCartItemsEqual(nextItems, snapshot.items)) {
      return;
    }

    commit(nextItems);
  };

  const removeItem = (productId: string): void => {
    ensureHydrated();
    const nextItems = removeCartItem(snapshot.items, productId);

    if (areCartItemsEqual(nextItems, snapshot.items)) {
      return;
    }

    commit(nextItems);
  };

  const clear = (): void => {
    ensureHydrated();

    if (snapshot.items.length === 0) {
      writeStoredItems([]);
      return;
    }

    commit([]);
  };

  return {
    subscribe,
    getSnapshot,
    getServerSnapshot,
    hydrate,
    addItem,
    setQuantity,
    removeItem,
    clear,
  };
}

export interface CartContextValue {
  readonly hydrated: boolean;
  readonly items: readonly CartItem[];
  readonly totalQuantity: number;
  readonly addItem: (productId: string) => AddItemOutcome;
  readonly setQuantity: (productId: string, quantity: number) => void;
  readonly removeItem: (productId: string) => void;
  readonly clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { readonly children: ReactNode }) {
  const [store] = useState(createCartStore);
  const snapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );

  useEffect(() => {
    store.hydrate();
  }, [store]);

  const value = useMemo<CartContextValue>(
    () => ({
      hydrated: snapshot.hydrated,
      items: snapshot.items,
      totalQuantity: getTotalCartQuantity(snapshot.items),
      addItem: store.addItem,
      setQuantity: store.setQuantity,
      removeItem: store.removeItem,
      clearCart: store.clear,
    }),
    [snapshot, store],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within a CartProvider.');
  }

  return context;
}

const subscribeToHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getHydratedServerSnapshot = () => false;

/**
 * Component-local hydration flag. Unlike the provider's store snapshot, this
 * always returns false during the hydration render of the calling component,
 * even when that component is inside a streamed Suspense boundary whose
 * hydration runs after the provider's mount effect. That keeps server HTML and
 * the first client render identical for cart indicators.
 */
export function useIsHydrated(): boolean {
  return useSyncExternalStore(
    subscribeToHydration,
    getHydratedSnapshot,
    getHydratedServerSnapshot,
  );
}
