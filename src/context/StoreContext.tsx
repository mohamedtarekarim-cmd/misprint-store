"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import { storeConfig, type Currency } from "@/config/store.config";
import type { CartItem, OrderRecord, SizeKey } from "@/lib/types";
import { cartKey, formatMoney, getProduct, getColor } from "@/lib/utils";

const K = {
  cart: "misprint.cart.v1",
  currency: "misprint.currency.v1",
  wishlist: "misprint.wishlist.v1",
  promo: "misprint.promo.v1",
  orders: "misprint.orders.v1",
};

export interface Toast {
  id: number;
  message: string;
}

interface Ctx {
  hydrated: boolean;
  items: CartItem[];
  count: number;
  addItem: (i: { slug: string; colorSlug: string; size: SizeKey; option?: string; qty?: number }, opts?: { open?: boolean; silent?: boolean }) => boolean;
  setQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  fmt: (egp: number) => string;
  wishlist: string[];
  toggleWish: (slug: string) => void;
  promo: string | null;
  applyPromo: (code: string) => { ok: boolean; message: string };
  removePromo: () => void;
  cartOpen: boolean;
  setCartOpen: (o: boolean) => void;
  toast: (m: string) => void;
  toasts: Toast[];
  dismissToast: (id: number) => void;
  orders: OrderRecord[];
  saveOrder: (o: OrderRecord) => void;
}

const StoreCtx = createContext<Ctx | null>(null);

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be blocked in some in-app browsers */
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [items, setItems] = useState<CartItem[]>([]);
  const [currency, setCurrencyState] = useState<Currency>(storeConfig.defaultCurrency);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [promo, setPromo] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);

  /* eslint-disable react-hooks/set-state-in-effect -- one-time hydration from localStorage (SSR-safe) */

  useEffect(() => {
    setItems(read<CartItem[]>(K.cart, []));
    setCurrencyState(read<Currency>(K.currency, storeConfig.defaultCurrency));
    setWishlist(read<string[]>(K.wishlist, []));
    setPromo(read<string | null>(K.promo, null));
    setOrders(read<OrderRecord[]>(K.orders, []));
    setHydrated(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (hydrated) write(K.cart, items);
  }, [items, hydrated]);
  useEffect(() => {
    if (hydrated) write(K.currency, currency);
  }, [currency, hydrated]);
  useEffect(() => {
    if (hydrated) write(K.wishlist, wishlist);
  }, [wishlist, hydrated]);
  useEffect(() => {
    if (hydrated) write(K.promo, promo);
  }, [promo, hydrated]);
  useEffect(() => {
    if (hydrated) write(K.orders, orders);
  }, [orders, hydrated]);

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback((message: string) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-2), { id, message }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
  }, []);

  const addItem: Ctx["addItem"] = useCallback(
    (i, opts) => {
      const p = getProduct(i.slug);
      if (!p) return false;
      const color = getColor(p, i.colorSlug);
      const available = color.stock[i.size];
      const key = cartKey(i.slug, color.slug, i.size, i.option);
      const qty = i.qty ?? 1;
      const current = items.find((x) => x.key === key)?.qty ?? 0;
      if (current + qty > available) {
        toast(available === 0 ? `${i.size} is sold out` : `Only ${available} left in ${i.size}`);
        return false;
      }
      setItems((prev) => {
        const existing = prev.find((x) => x.key === key);
        if (existing) return prev.map((x) => (x.key === key ? { ...x, qty: x.qty + qty } : x));
        return [...prev, { key, slug: i.slug, colorSlug: color.slug, size: i.size, option: i.option, qty }];
      });
      if (!opts?.silent) toast(`${p.name.replace(/[“”]/g, "")} added to bag`);
      if (opts?.open) setCartOpen(true);
      return true;
    },
    [items, toast],
  );

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      prev
        .map((x) => {
          if (x.key !== key) return x;
          const p = getProduct(x.slug);
          const max = p ? getColor(p, x.colorSlug).stock[x.size] : 99;
          return { ...x, qty: Math.min(qty, max) };
        })
        .filter((x) => x.qty > 0),
    );
  }, []);
  const removeItem = useCallback((key: string) => setItems((prev) => prev.filter((x) => x.key !== key)), []);
  const clearCart = useCallback(() => {
    setItems([]);
    setPromo(null);
  }, []);

  const setCurrency = useCallback((c: Currency) => setCurrencyState(c), []);
  const fmt = useCallback((egp: number) => formatMoney(egp, currency), [currency]);

  const toggleWish = useCallback(
    (slug: string) => {
      setWishlist((prev) => {
        const has = prev.includes(slug);
        toast(has ? "Removed from wishlist" : "Saved to wishlist");
        return has ? prev.filter((s) => s !== slug) : [...prev, slug];
      });
    },
    [toast],
  );

  const applyPromo = useCallback(
    (code: string) => {
      const c = code.trim();
      const found = storeConfig.promoCodes.find((p) => p.code.toLowerCase() === c.toLowerCase());
      if (!c) return { ok: false, message: "Enter a code first." };
      if (!found) return { ok: false, message: "That code isn’t valid." };
      setPromo(found.code);
      toast(`${found.code} applied — ${found.label}`);
      return { ok: true, message: `${found.code} applied — ${found.label}` };
    },
    [toast],
  );
  const removePromo = useCallback(() => setPromo(null), []);

  const saveOrder = useCallback((o: OrderRecord) => {
    setOrders((prev) => [o, ...prev.filter((x) => x.id !== o.id)]);
  }, []);

  const count = useMemo(() => items.reduce((n, i) => n + i.qty, 0), [items]);

  const value: Ctx = {
    hydrated,
    items,
    count,
    addItem,
    setQty,
    removeItem,
    clearCart,
    currency,
    setCurrency,
    fmt,
    wishlist,
    toggleWish,
    promo,
    applyPromo,
    removePromo,
    cartOpen,
    setCartOpen,
    toast,
    toasts,
    dismissToast,
    orders,
    saveOrder,
  };

  return (
    <StoreCtx.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </StoreCtx.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}


