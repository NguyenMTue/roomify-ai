"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartItem } from "@/types/store";

const CART_STORAGE_KEY = "roomify_cart";

interface CartContextValue {
  items: CartItem[];
  isHydrated: boolean;
  totalItems: number;
  totalAmount: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  addCombo: (comboItems: CartItem[]) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function sanitizeCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is CartItem =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof (item as CartItem).productId === "string" &&
      typeof (item as CartItem).name === "string" &&
      typeof (item as CartItem).price === "number" &&
      typeof (item as CartItem).imageUrl === "string" &&
      typeof (item as CartItem).quantity === "number" &&
      (item as CartItem).quantity > 0
  );
}

function mergeItems(existing: CartItem[], incoming: CartItem[]): CartItem[] {
  const next = existing.map((item) => ({ ...item }));
  for (const item of incoming) {
    const qty = Math.max(1, Math.round(item.quantity));
    const found = next.find((x) => x.productId === item.productId);
    if (found) {
      found.quantity += qty;
      found.price = item.price;
      found.name = item.name;
      found.imageUrl = item.imageUrl;
    } else {
      next.push({ ...item, quantity: qty });
    }
  }
  return next;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        setItems(sanitizeCartItems(JSON.parse(saved)));
      }
    } catch {
      // Ignore invalid JSON in localStorage
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore localStorage quota errors
    }
  }, [items, isHydrated]);

  const addItem = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1) => {
      const safeQty = Math.max(1, Math.round(quantity));
      setItems((prev) => mergeItems(prev, [{ ...item, quantity: safeQty }]));
    },
    []
  );

  const addCombo = useCallback((comboItems: CartItem[]) => {
    const valid = sanitizeCartItems(comboItems);
    if (valid.length === 0) return;
    setItems((prev) => mergeItems(prev, valid));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const safeQty = Math.round(quantity);
    setItems((prev) =>
      safeQty <= 0
        ? prev.filter((item) => item.productId !== productId)
        : prev.map((item) =>
            item.productId === productId ? { ...item, quantity: safeQty } : item
          )
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalAmount = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isHydrated,
      totalItems,
      totalAmount,
      addItem,
      addCombo,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      isHydrated,
      totalItems,
      totalAmount,
      addItem,
      addCombo,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart phải được dùng bên trong CartProvider.");
  }
  return ctx;
}
