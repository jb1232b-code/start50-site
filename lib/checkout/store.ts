"use client";

/* =========================================================================
   Client-side checkout store — cart, orders and in-progress drafts persisted
   to localStorage. Phase 1 has no backend: guest orders live on the device.
   Uses useSyncExternalStore so components re-render on change and SSR renders
   an empty (hydration-safe) snapshot.
   ========================================================================= */

import { useSyncExternalStore } from "react";
import type { CartItem, Customer, Order, TimelineEntry } from "./types";
import { summarize } from "./summary";
import { mockPayment } from "@/lib/adapters/mock";
import { ORDER_STATES, type OrderState } from "@/lib/catalog/order-states";

const CART_KEY = "start50.cart.v1";
const ORDERS_KEY = "start50.orders.v1";
const DRAFT_PREFIX = "start50.draft.";

type State = { cart: CartItem[]; orders: Order[] };

const EMPTY: State = { cart: [], orders: [] };
let state: State = EMPTY;
let hydrated = false;
const listeners = new Set<() => void>();

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function ensureHydrated() {
  if (hydrated || typeof window === "undefined") return;
  state = {
    cart: read<CartItem[]>(CART_KEY, []),
    orders: read<Order[]>(ORDERS_KEY, []),
  };
  hydrated = true;
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify(state.orders));
  } catch {
    /* storage full / unavailable — ignore */
  }
}

function emit() {
  for (const l of listeners) l();
}

function set(next: State) {
  state = next;
  persist();
  emit();
}

/* ----------------------------- subscription ----------------------------- */

function subscribe(cb: () => void) {
  ensureHydrated();
  listeners.add(cb);
  // Keep in sync across tabs.
  const onStorage = (e: StorageEvent) => {
    if (e.key === CART_KEY || e.key === ORDERS_KEY) {
      hydrated = false;
      ensureHydrated();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): State {
  ensureHydrated();
  return state;
}

function getServerSnapshot(): State {
  return EMPTY;
}

/* ------------------------------- mutations ------------------------------- */

export function addToCart(item: CartItem) {
  ensureHydrated();
  // Merge if the exact same product+package is already present (bump nothing — keep one).
  const existing = state.cart.find((i) => i.productId === item.productId && i.packageId === item.packageId);
  const cart = existing
    ? state.cart.map((i) => (i.key === existing.key ? { ...item, key: existing.key } : i))
    : [...state.cart, item];
  set({ ...state, cart });
}

export function removeFromCart(key: string) {
  ensureHydrated();
  set({ ...state, cart: state.cart.filter((i) => i.key !== key) });
}

export function clearCart() {
  ensureHydrated();
  set({ ...state, cart: [] });
}

export function newLineKey() {
  return `ln_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function newOrderId() {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const t = Date.now().toString(36).slice(-4).toUpperCase();
  return `ST-${t}${rand}`;
}

/** Place a sandbox order from the given items (cart or a single buy-now line). */
export async function placeOrder(
  items: CartItem[],
  customer: Customer,
  attribution?: Record<string, string>,
  opts?: { paymentRef?: string; sandbox?: boolean },
): Promise<Order> {
  ensureHydrated();
  const s = summarize(items);
  const id = newOrderId();

  // Real payment (e.g. Stripe test) passes a paymentRef and we skip the mock charge.
  const sandbox = opts?.sandbox ?? !opts?.paymentRef;
  const paymentRef =
    opts?.paymentRef ??
    (await mockPayment.charge({
      amount: s.dueToday,
      currency: "USD",
      description: items.map((i) => i.productName).join(", "),
      customerEmail: customer.email,
      orderRef: id,
    })).reference;

  const now = new Date().toISOString();
  const timeline: TimelineEntry[] = [
    { state: "payment_pending", at: now, note: sandbox ? "Sandbox checkout started" : "Checkout started" },
    { state: "paid", at: now, note: sandbox ? "Sandbox payment confirmed — no card charged" : "Payment confirmed" },
    { state: "queued", at: now, note: "Your order is in the queue" },
  ];

  const order: Order = {
    id,
    createdAt: now,
    customer,
    items,
    dueToday: s.dueToday,
    tax: s.tax,
    recurring: s.recurring,
    currency: "USD",
    state: "queued",
    timeline,
    paymentRef,
    attribution,
    sandbox,
  };

  set({ cart: state.cart, orders: [order, ...state.orders] });
  return order;
}

export function getOrder(id: string): Order | undefined {
  ensureHydrated();
  return state.orders.find((o) => o.id === id);
}

/** Demo-only: advance an order to the next lifecycle state. */
export function advanceOrder(id: string) {
  ensureHydrated();
  const flow: OrderState[] = ["queued", "building", "review", "approved", "publishing", "live"];
  const orders = state.orders.map((o) => {
    if (o.id !== id) return o;
    const idx = flow.indexOf(o.state);
    if (idx === -1 || idx >= flow.length - 1) return o;
    const next = flow[idx + 1];
    const notes: Partial<Record<OrderState, string>> = {
      building: "We’ve started building your order",
      review: "Draft ready — awaiting your review",
      approved: "Approved — preparing to publish",
      publishing: "Publishing your work",
      live: "Your order is live 🎉",
    };
    return {
      ...o,
      state: next,
      timeline: [...o.timeline, { state: next, at: new Date().toISOString(), note: notes[next] }],
    };
  });
  set({ ...state, orders });
}

export { ORDER_STATES };

/* -------------------------------- hooks --------------------------------- */

export function useCart(): CartItem[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot).cart;
}

export function useCartCount(): number {
  return useCart().length;
}

export function useOrders(): Order[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot).orders;
}

export function useOrder(id: string): Order | undefined {
  const orders = useOrders();
  return orders.find((o) => o.id === id);
}

/* ----------------------------- draft helpers ----------------------------- */

export function loadDraft<T>(key: string, fallback: T): T {
  return read<T>(DRAFT_PREFIX + key, fallback);
}

export function saveDraft<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DRAFT_PREFIX + key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

export function clearDraft(key: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(DRAFT_PREFIX + key);
  } catch {
    /* ignore */
  }
}
