// Shared prototype store: one source of truth for the UPM User, Cafe Staff and Runner
// portals. Orders, order items, payments and statuses are persisted in Oracle through
// the Spring Boot backend (see ./api.ts). Chat, notifications, GPS simulation and the
// A4 "No Runner available" demo switch remain local prototype behaviour.
import { useMemo, useSyncExternalStore } from "react";
import { menuItems as seedMenu } from "./mockData";
import { api, type ApiOrder } from "./api";

export type OrderStatus = "created" | "received" | "preparing" | "ready" | "transit" | "delivered" | "cancelled";
export type PaymentStatus = "awaiting" | "confirmed" | "failed";
// SRS 3.3 payment methods. "E-Wallet" is kept as a legacy value for previously saved sessions.
export type PayMethod = "FPX" | "TNG" | "GrabPay" | "Debit Card" | "Credit Card" | "E-Wallet";
const PAY_LABELS: Record<string, string> = { FPX: "FPX Online Banking", TNG: "Touch 'n Go eWallet", GrabPay: "GrabPay", "Debit Card": "Debit Card", "Credit Card": "Credit Card", "E-Wallet": "E-Wallet" };
export const paymentLabel = (method: PayMethod) => PAY_LABELS[method] ?? method;
export const money = (amount: number) => `RM ${amount.toFixed(2)}`;
const orderNumber = (id: string) => (id.split("-").pop() ?? id).padStart(4, "0");
export const cafeOrderId = (id: string) => `ORD-${orderNumber(id)}`;
export const cafeTransactionId = (id: string) => `TXN-${orderNumber(id)}`;
export type PaymentStep = "confirm" | "processing" | "success" | "failed" | "invalid";
interface PaymentAttempt {
  order: Order;
  step: PaymentStep;
  outcome?: "success" | "failed" | "invalid";
  due?: number;
  paidAt?: string;
}
export type MsgState = "sending" | "sent" | "failed";

export interface MenuItem { id: number; name: string; price: number; desc: string; category: string; available: boolean; img: string }
export interface OrderItem { name: string; qty: number; price: number }
export interface Order {
  id: string; vendor: string; customer: string; mine: boolean;
  items: OrderItem[]; deliveryFee: number; total: number;
  address: string; notes: string; payment: PayMethod; paymentStatus: PaymentStatus;
  status: OrderStatus; prep: number; runner: string | null;
  pickup: string; distance: string; eta: string; date: string;
  pickupPos: number;   // runner device position while heading to the cafe (0..1)
  truePos: number;     // runner device position while delivering (0..1)
  progress: number;    // last position successfully received by the server (0..1)
  locUpdatedAt: string | null; pendingLoc: number; stale?: boolean; declined?: boolean;
  runnerDelayed?: boolean; // A4: no Runner available, request is in the waiting queue
}
export interface Notif { id: number; orderId?: string; type: "order" | "tracking" | "promo" | "system"; title: string; body: string; time: string; read: boolean }
export interface ChatMsg { id: number; from: "user" | "runner"; text: string; time: string; state: MsgState }
export type Portal = "student" | "vendor" | "runner";

export const RUNNER_NAME = "Haziq Rahman";
export const CAFE_NAME = "Warung Pak Ali";
export const USER_NAME = "Ahmad Zafran";
export const DELIVERY_FEE = 3.0;
export const SUPPORTED_LOCATIONS = [
  "Kolej Kelima", "Kolej Pertama", "Kolej Kedua", "Kolej Ketiga", "Kolej Keempat", "Kolej Kesepuluh",
  "Fakulti Sains", "Fakulti Kejuruteraan", "Perpustakaan Sultan Abdul Samad", "Pusat Kesihatan UPM",
  "Dewan Besar", "Kompleks Sukan", "Pejabat Pengurusan",
];
export const isSupportedLocation = (s: string) =>
  SUPPORTED_LOCATIONS.some((l) => s.toLowerCase().includes(l.toLowerCase())) ||
  /\b(library|perpustakaan|pusat kesihatan|dpp)\b/i.test(s);

const now = () => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

interface State {
  menu: MenuItem[]; cart: Record<number, number>;
  checkout: { location: string; notes: string; payment: PayMethod | "" };
  paymentAttempt?: PaymentAttempt; invalidPaymentInfo: boolean;
  cafePaymentAlerts: string[]; noRunnerDemo: boolean;
  rNotifs: Notif[]; pendingRNotifs: Notif[];
  orders: Order[]; notifs: Notif[]; pendingNotifs: Notif[]; chats: Record<string, ChatMsg[]>;
  net: Record<Portal, boolean>; gpsOn: boolean; failNextPayment: boolean; uid: number;
}

const KEY = "putrago-proto-v4";
const initial = (): State => ({
  menu: seedMenu as MenuItem[], cart: { 1: 1, 3: 1 },
  checkout: { location: "Kolej Kelima, Block C, Room 214", notes: "", payment: "" },
  paymentAttempt: undefined, invalidPaymentInfo: false,
  cafePaymentAlerts: [], noRunnerDemo: false,
  orders: [], notifs: [], pendingNotifs: [], rNotifs: [], pendingRNotifs: [], chats: {},
  net: { student: true, vendor: true, runner: true }, gpsOn: true, failNextPayment: false, uid: 100,
});
let state: State = (() => {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<State>;
      return {
        ...initial(), ...saved,
        // orders always come from Oracle via GET /api/orders
        orders: [],
        checkout: { ...initial().checkout, ...(saved.checkout ?? {}), payment: saved.paymentAttempt ? (saved.checkout?.payment ?? "") : "" },
      };
    }
  } catch { /* ignore */ }
  return initial();
})();
const listeners = new Set<() => void>();
function set(fn: (s: State) => Partial<State>) {
  state = { ...state, ...fn(state) };
  try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
  listeners.forEach((l) => l());
}
export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => sel(state));
}
export const getState = () => state;
export const dismissCafePaymentAlert = (id: string) =>
  set((s) => ({ cafePaymentAlerts: s.cafePaymentAlerts.filter((orderId) => orderId !== id) }));
export const resetDemo = () => { set(() => initial()); void loadOrders(); };

// ── Backend mapping ─────────────────────────────────────────
function fromApi(dto: ApiOrder, prev?: Order): Order {
  return {
    id: dto.id,
    vendor: dto.vendor,
    customer: dto.customer,
    mine: dto.customer === USER_NAME,
    items: dto.items.map((item) => ({ name: item.name, qty: item.qty, price: Number(item.price) })),
    deliveryFee: Number(dto.deliveryFee),
    total: Number(dto.total),
    address: dto.address,
    notes: dto.notes ?? "",
    payment: (dto.payment || "TNG") as PayMethod,
    paymentStatus: dto.paymentStatus,
    status: dto.status,
    prep: dto.prep,
    runner: dto.runner ?? null,
    pickup: prev?.pickup ?? "DPP Anjung Murni Cafeteria",
    distance: prev?.distance ?? "0.8 km",
    eta: prev?.eta ?? "8 min",
    date: dto.date,
    pickupPos: prev?.pickupPos ?? 0.1,
    truePos: prev?.truePos ?? 0.08,
    progress: prev?.progress ?? 0.08,
    locUpdatedAt: prev?.locUpdatedAt ?? null,
    pendingLoc: prev?.pendingLoc ?? 0,
    stale: false,
    declined: prev?.declined ?? false,
    runnerDelayed: dto.runnerDelayed,
  };
}

function replaceOrder(dto: ApiOrder) {
  set((s) => {
    const prev = s.orders.find((o) => o.id === dto.id);
    const next = fromApi(dto, prev);
    return { orders: s.orders.map((o) => (o.id === dto.id ? next : o)) };
  });
}

let loadingOrders = false;
export async function loadOrders(): Promise<void> {
  if (loadingOrders) return;
  loadingOrders = true;
  try {
    const list = await api.listOrders();
    set((s) => ({
      orders: list.map((dto) => fromApi(dto, s.orders.find((o) => o.id === dto.id))),
    }));
  } catch {
    // Backend not running / unreachable: keep whatever is currently displayed.
  } finally {
    loadingOrders = false;
  }
}

// ── helpers ─────────────────────────────────────────────────
function notify(orderId: string, type: Notif["type"], title: string, body: string) {
  set((s) => {
    const n: Notif = { id: s.uid, orderId, type, title, body, time: "Just now", read: false };
    // Offline devices keep the notification and sync it when connectivity returns.
    return s.net.student ? { notifs: [n, ...s.notifs], uid: s.uid + 1 } : { pendingNotifs: [n, ...s.pendingNotifs], uid: s.uid + 1 };
  });
}

function rNotify(orderId: string, type: Notif["type"], title: string, body: string) {
  set((s) => {
    const n: Notif = { id: s.uid, orderId, type, title, body, time: "Just now", read: false };
    return s.net.runner ? { rNotifs: [n, ...s.rNotifs], uid: s.uid + 1 } : { pendingRNotifs: [n, ...s.pendingRNotifs], uid: s.uid + 1 };
  });
}
export const markAllRRead = () => set((s) => ({ rNotifs: s.rNotifs.map((n) => ({ ...n, read: true })) }));

export function statusInfo(o: Order) {
  switch (o.status) {
    case "created":   return { label: "Order Created",    sub: o.paymentStatus === "failed" ? "Payment failed · pay again or cancel" : "Payment Pending", tone: "muted" as const };
    case "received":  return { label: "Order Received",   sub: "Payment confirmed · cafe will start preparing", tone: "primary" as const };
    case "preparing": return { label: "Preparing",        sub: "Food is being prepared", tone: "primary" as const };
    case "ready":     return { label: "Preparing",        sub: o.runnerDelayed && !o.runner ? "Food is ready · waiting for a Runner" : "Ready for pickup", tone: "primary" as const };
    case "transit":   return { label: "Order In Transit", sub: "Runner is delivering your order", tone: "accent" as const };
    case "delivered": return { label: "Order Delivered",  sub: "Delivery completed", tone: "green" as const };
    default:          return { label: "Order Cancelled",  sub: "This order was cancelled", tone: "red" as const };
  }
}
export const isActive = (o: Order) => o.status !== "delivered" && o.status !== "cancelled";
export const canCancel = (o: Order) => o.status === "created";
export const REFUND_NOTE = "If any payment was deducted, it will be refunded to your original payment method within 3–5 working days.";

// ── Network / device simulation ─────────────────────────────
export function setNet(p: Portal, on: boolean) {
  set((s) => {
    const next: Partial<State> = { net: { ...s.net, [p]: on } };
    if (p === "student" && on && s.pendingNotifs.length) {
      next.notifs = [...s.pendingNotifs, ...s.notifs]; next.pendingNotifs = [];
    }
    if (p === "runner" && on && s.pendingRNotifs.length) { next.rNotifs = [...s.pendingRNotifs, ...s.rNotifs]; next.pendingRNotifs = []; }
    return next;
  });
  if (p === "runner" && on) flushLocations();
}
export const setGps = (on: boolean) => { set(() => ({ gpsOn: on })); if (on) flushLocations(); };
export const setFailNextPayment = (v: boolean) => set(() => ({ failNextPayment: v }));
export const setInvalidPaymentInfo = (v: boolean) => set(() => ({ invalidPaymentInfo: v }));

function flushLocations() {
  set((s) => ({ orders: s.orders.map((o) => (o.status === "transit" && o.pendingLoc > 0 ? { ...o, progress: o.truePos, pendingLoc: 0, locUpdatedAt: now() } : o)) }));
}

// Runner GPS ticker — location is transmitted every 2 s (requirement: ≤ 5 s).
if (typeof window !== "undefined") {
  setInterval(() => {
    if (!state.orders.some((o) => o.runner && isActive(o))) return;
    set((st) => ({
      orders: st.orders.map((o) => {
        if (!o.runner || !isActive(o)) return o;
        if (o.status !== "transit") return { ...o, pickupPos: Math.min(0.96, o.pickupPos + 0.04) };
        const truePos = Math.min(0.96, o.truePos + 0.05);
        if (st.net.runner && st.gpsOn) return { ...o, truePos, progress: truePos, locUpdatedAt: now(), pendingLoc: 0 };
        return { ...o, truePos, pendingLoc: o.pendingLoc + 1 };
      }),
    }));
  }, 2000);
}

// ── UPM User: cart & ordering ───────────────────────────────
export const setQty = (id: number, qty: number) =>
  set((s) => {
    if (s.paymentAttempt?.step === "confirm" || s.paymentAttempt?.step === "processing") return {};
    const cart = { ...s.cart }; if (qty <= 0) delete cart[id]; else cart[id] = qty; return { cart };
  });
export const setCheckout = (p: Partial<State["checkout"]>) => set((s) => ({ checkout: { ...s.checkout, ...p } }));

let creatingOrder = false;
/** Place Order: creates the order in Oracle as ORDER_CREATED (payment pending) and opens Confirm Payment. */
export async function beginPayment(): Promise<boolean> {
  const s = state;
  if (creatingOrder) return false;
  if (!s.checkout.payment || s.paymentAttempt?.step === "confirm" || s.paymentAttempt?.step === "processing") return false;
  const items = Object.entries(s.cart).map(([id, qty]) => {
    const m = s.menu.find((x) => x.id === +id)!;
    return { name: m.name, quantity: qty, unitPrice: m.price };
  });
  if (!items.length) return false;

  creatingOrder = true;
  try {
    const dto = await api.createOrder({
      customerName: USER_NAME,
      cafeName: CAFE_NAME,
      deliveryAddress: s.checkout.location,
      notes: s.checkout.notes,
      paymentMethod: s.checkout.payment,
      deliveryFee: DELIVERY_FEE,
      items,
    });
    const order = fromApi(dto);
    set((st) => ({
      orders: [order, ...st.orders.filter((o) => o.id !== order.id)],
      cart: {},
      paymentAttempt: { order, step: "confirm" },
    }));
    return true;
  } finally {
    creatingOrder = false;
  }
}

/** Pay Now / Retry for an order that is still ORDER CREATED. Never changes the order status by itself. */
export function payExistingOrder(id: string, method?: PayMethod | "") {
  const o = state.orders.find((x) => x.id === id);
  if (!o || o.status !== "created" || state.paymentAttempt?.step === "processing") return false;
  const updated: Order = { ...o, payment: method || o.payment, paymentStatus: "awaiting" };
  set((s) => ({ orders: s.orders.map((x) => (x.id === id ? updated : x)), paymentAttempt: { order: updated, step: "confirm" } }));
  return true;
}

export function startPayment() {
  const attempt = state.paymentAttempt;
  if (attempt?.step !== "confirm") return;
  const outcome = state.invalidPaymentInfo ? "invalid" : state.failNextPayment ? "failed" : "success";
  set(() => ({
    paymentAttempt: { ...attempt, step: "processing", outcome, due: Date.now() + 2200 },
    failNextPayment: false, invalidPaymentInfo: false,
  }));
  queuePaymentResult();
}

function queuePaymentResult() {
  if (typeof window === "undefined" || state.paymentAttempt?.step !== "processing") return;
  window.setTimeout(() => { void finishPayment(); }, Math.max(0, (state.paymentAttempt.due ?? 0) - Date.now()) + 10);
}
queuePaymentResult();

export async function finishPayment(): Promise<void> {
  const attempt = state.paymentAttempt;
  if (attempt?.step !== "processing" || !attempt.outcome || Date.now() < (attempt.due ?? 0)) return;
  const { id, payment } = attempt.order;
  const outcome = attempt.outcome;
  try {
    const dto = await api.pay(id, payment, outcome);
    const updated = fromApi(dto, state.orders.find((o) => o.id === id));
    set((s) => {
      const next: Partial<State> = {
        orders: s.orders.map((o) => (o.id === id ? updated : o)),
        paymentAttempt: {
          ...attempt,
          order: updated,
          step: outcome === "success" ? "success" : outcome,
          paidAt: outcome === "success" ? new Date().toISOString() : attempt.paidAt,
        },
      };
      if (outcome === "success") {
        next.checkout = { ...s.checkout, payment: "" };
        next.cafePaymentAlerts = [id, ...s.cafePaymentAlerts.filter((orderId) => orderId !== id)];
      }
      return next;
    });
    if (outcome === "success") {
      notify(id, "order", "Order received", `Payment confirmed. Your order #${id} has been received by the cafe.`);
    }
  } catch {
    // Backend refused or unreachable: surface it as a failed payment; the order stays ORDER_CREATED.
    set((s) => ({
      paymentAttempt: { ...attempt, step: outcome === "success" ? "failed" : outcome },
      orders: s.orders.map((o) => (o.id === id ? { ...o, paymentStatus: "failed" } : o)),
    }));
  }
}

export function leavePayment(clearMethod = false) {
  if (state.paymentAttempt?.step === "processing") return;
  set((s) => ({
    paymentAttempt: undefined,
    checkout: { ...s.checkout, payment: clearMethod ? "" : s.checkout.payment },
  }));
}

export async function cancelOrder(id: string): Promise<boolean> {
  const o = state.orders.find((x) => x.id === id);
  if (!o || !canCancel(o)) return false;
  try {
    const dto = await api.cancelOrder(id);
    replaceOrder(dto);
    notify(id, "order", "Order cancelled", `Order #${id} was cancelled. ${o.paymentStatus === "confirmed" ? REFUND_NOTE : "You have not been charged."}`);
    return true;
  } catch {
    return false;
  }
}

// ── Cafe staff ──────────────────────────────────────────────
export async function acceptOrder(id: string): Promise<boolean> {
  const o = state.orders.find((x) => x.id === id);
  if (!o || o.paymentStatus !== "confirmed" || o.status !== "received") return false;
  try {
    const dto = await api.acceptOrder(id);
    replaceOrder(dto);
    notify(id, "order", "Order being prepared", `${o.vendor} is preparing your order #${id}.`);
    return true;
  } catch {
    return false;
  }
}

export async function rejectOrder(id: string): Promise<boolean> {
  const o = state.orders.find((x) => x.id === id);
  if (!o) return false;
  try {
    const dto = await api.rejectOrder(id);
    replaceOrder(dto);
    notify(id, "order", "Order cancelled", `The cafe could not accept order #${id}. ${o.paymentStatus === "confirmed" ? "Your payment will be refunded." : "You have not been charged."}`);
    return true;
  } catch {
    return false;
  }
}

export async function advancePrep(id: string): Promise<boolean> {
  const o = state.orders.find((x) => x.id === id);
  if (!o || o.status !== "preparing") return false;
  try {
    const dto = await api.advancePrep(id);
    replaceOrder(dto);
    return true;
  } catch {
    return false;
  }
}

export async function markReady(id: string): Promise<boolean> {
  const o = state.orders.find((x) => x.id === id);
  if (!o || o.status !== "preparing" || o.prep < 100) return false;
  const noRunner = state.noRunnerDemo && !o.runner;
  try {
    const dto = await api.markReady(id, noRunner);
    const updated = fromApi(dto, o);
    set((s) => ({ orders: s.orders.map((x) => (x.id === id ? updated : x)) }));
    // A4: no Runner available -> request waits in the queue and the UPM User is told about the delay.
    if (updated.runnerDelayed && !updated.runner) {
      notify(id, "order", "Runner Assignment Delayed", `No Runner is currently available for Order #${id}. Your order is waiting for a Runner to accept the delivery request. We will notify you when a Runner is assigned.`);
    }
    if (!updated.runner) {
      rNotify(id, "order", "New delivery request", `Order #${id} from ${updated.vendor} is ready for pickup.`);
    }
    return true;
  } catch {
    return false;
  }
}

export function saveMenuItem(item: Omit<MenuItem, "id" | "img"> & { id?: number }): "ok" | "offline" {
  if (!state.net.vendor) return "offline";
  set((s) => item.id
    ? { menu: s.menu.map((m) => (m.id === item.id ? { ...m, ...item, id: m.id } : m)) }
    : { menu: [...s.menu, { ...item, id: s.uid, img: "1677921755291-c39158477b8e" }], uid: s.uid + 1 });
  return "ok";
}
export function deleteMenuItem(id: number): "ok" | "offline" {
  if (!state.net.vendor) return "offline";
  set((s) => { const cart = { ...s.cart }; delete cart[id]; return { menu: s.menu.filter((m) => m.id !== id), cart }; });
  return "ok";
}

// ── Runner ──────────────────────────────────────────────────
export const setNoRunnerDemo = (v: boolean) => set(() => ({ noRunnerDemo: v }));
export const runnerJobs = (s: State) => s.noRunnerDemo ? [] : s.orders.filter((o) => o.paymentStatus === "confirmed" && !o.runner && !o.declined && o.status === "ready");
export const runnerActive = (s: State) => s.orders.filter((o) => o.runner === RUNNER_NAME && isActive(o));

export async function acceptJob(id: string): Promise<"ok" | "unavailable"> {
  const o = state.orders.find((x) => x.id === id);
  if (!o || o.declined || o.runner || !isActive(o)) {
    rNotify(id, "order", "Delivery request unavailable", `Order #${id} was already accepted by another runner.`);
    return "unavailable";
  }
  try {
    const dto = await api.acceptDelivery(id, RUNNER_NAME);
    const updated = fromApi(dto, o);
    set((s) => ({ orders: s.orders.map((x) => (x.id === id ? updated : x)) }));
    rNotify(id, "tracking", "Delivery assignment accepted", `You accepted order #${id} from ${o.vendor}.`);
    if (o.mine && o.runnerDelayed) notify(id, "tracking", "Runner Assigned", `A Runner has accepted Order #${id}. Your delivery will proceed shortly.`);
    else if (o.mine) notify(id, "tracking", "Runner assigned", `${RUNNER_NAME.split(" ")[0]} is assigned to order #${id} and is heading to the cafe.`);
    return "ok";
  } catch (error) {
    const status = (error as { status?: number }).status;
    if (status === 409) {
      rNotify(id, "order", "Delivery request unavailable", `Order #${id} was already accepted by another runner.`);
    }
    return "unavailable";
  }
}
export const declineJob = (id: string) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, declined: true } : o)) }));

export async function confirmPickup(id: string): Promise<boolean> {
  const o = state.orders.find((x) => x.id === id);
  if (!o || o.status !== "ready") return false;
  try {
    const dto = await api.pickup(id);
    replaceOrder(dto);
    notify(id, "tracking", "Order in transit", `Your order #${id} has been collected and is on its way.`);
    rNotify(id, "tracking", "Order In Transit", `Pickup confirmed for order #${id}.`);
    return true;
  } catch {
    return false;
  }
}

export async function markDelivered(id: string): Promise<boolean> {
  try {
    const dto = await api.deliver(id);
    replaceOrder(dto);
    notify(id, "order", "Order delivered", `Your order #${id} has been delivered. Enjoy!`);
    rNotify(id, "order", "Order Delivered", `Order #${id} was delivered successfully.`);
    return true;
  } catch {
    return false;
  }
}

// ── Chat (UPM User ↔ assigned Runner only) ──────────────────
export const chatFor = (s: State, id?: string) => (id ? s.chats[id] ?? [] : []);
function deliverMsg(orderId: string, msgId: number) {
  setTimeout(() => {
    const ok = state.net.student && state.net.runner;
    set((s) => ({ chats: { ...s.chats, [orderId]: (s.chats[orderId] ?? []).map((m) => (m.id === msgId ? { ...m, state: ok ? "sent" : "failed" } : m)) } }));
  }, 1200);
}
export function sendMsg(orderId: string, from: "user" | "runner", text: string) {
  const t = text.trim(); if (!t) return;
  const id = state.uid;
  set((s) => ({ uid: s.uid + 1, chats: { ...s.chats, [orderId]: [...(s.chats[orderId] ?? []), { id, from, text: t, time: now(), state: "sending" }] } }));
  deliverMsg(orderId, id);
}
export function retryMsg(orderId: string, msgId: number) {
  set((s) => ({ chats: { ...s.chats, [orderId]: (s.chats[orderId] ?? []).map((m) => (m.id === msgId ? { ...m, state: "sending" } : m)) } }));
  deliverMsg(orderId, msgId);
}

export function markAllRead() { set((s) => ({ notifs: s.notifs.map((n) => ({ ...n, read: true })) })); }
export const markRead = (id: number) => set((s) => ({ notifs: s.notifs.map((n) => (n.id === id ? { ...n, read: true } : n)) }));

// Derived-list hooks (select the stable orders array, then filter) to keep getSnapshot cached.
export const useRunnerJobs = () => { const o = useStore((s) => s.orders); const noRunner = useStore((s) => s.noRunnerDemo); return useMemo(() => runnerJobs({ orders: o, noRunnerDemo: noRunner } as State), [o, noRunner]); };
export const useRunnerActive = () => { const o = useStore((s) => s.orders); return useMemo(() => runnerActive({ orders: o } as State), [o]); };

// ── Backend sync ─────────────────────────────────────────────
// Load orders from Oracle on startup and poll for changes made by another role.
if (typeof window !== "undefined") {
  void loadOrders();
  setInterval(() => { void loadOrders(); }, 3000);
  window.addEventListener("focus", () => { void loadOrders(); });
}
