// Lightweight shared prototype store: one source of truth for the UPM User, Cafe Staff
// and Runner portals so the order workflow works end-to-end in the prototype.
import { useMemo, useSyncExternalStore } from "react";
import { menuItems as seedMenu } from "./mockData";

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

const mk = (o: Partial<Order> & Pick<Order, "id" | "vendor" | "customer" | "items" | "status">): Order => ({
  mine: false, deliveryFee: DELIVERY_FEE, total: 0, address: "Kolej Kelima, Block C", notes: "", payment: "TNG",
  paymentStatus: "confirmed", prep: 0, runner: null, pickup: "DPP Anjung Murni Cafeteria", distance: "0.8 km", eta: "8 min",
  date: "Today", pickupPos: 0.1, truePos: 0.08, progress: 0.08, locUpdatedAt: null, pendingLoc: 0, ...o,
}) as Order;
const sum = (items: OrderItem[]) => items.reduce((s, i) => s + i.price * i.qty, 0);
const withTotal = (o: Order): Order => ({ ...o, total: o.total || sum(o.items) + o.deliveryFee });

const paymentDemoOrders = [
  mk({ id: "0013", vendor: CAFE_NAME, customer: USER_NAME, status: "received", payment: "FPX", date: "Today, 10:46 AM",
    items: [{ name: "Nasi Lemak Special", qty: 1, price: 7.5 }, { name: "Teh Tarik", qty: 1, price: 2.5 }] }),
  mk({ id: "0014", vendor: CAFE_NAME, customer: "Siti Hajar", status: "created", payment: "FPX", paymentStatus: "awaiting", date: "Today, 10:44 AM",
    items: [{ name: "Ayam Goreng Set", qty: 1, price: 5.5 }] }),
  mk({ id: "0015", vendor: CAFE_NAME, customer: "Daniel Lim", status: "created", payment: "FPX", paymentStatus: "failed", date: "Today, 10:42 AM",
    items: [{ name: "Mee Goreng Mamak", qty: 1, price: 6 }] }),
].map(withTotal);

const seedOrders: Order[] = [
  ...paymentDemoOrders,
  mk({ id: "ORD-2024-893", vendor: CAFE_NAME, customer: USER_NAME, mine: true, status: "preparing", prep: 50, runner: RUNNER_NAME, pickupPos: 0.55, date: "Today, 12:30 PM", address: "Kolej Kelima, Block C, Room 214",
    items: [{ name: "Nasi Lemak Special", qty: 1, price: 7.5 }, { name: "Teh Tarik", qty: 2, price: 2.5 }] }),
  mk({ id: "ORD-2024-895", vendor: "Café Seri UPM", customer: USER_NAME, mine: true, status: "created", paymentStatus: "failed", date: "Today, 12:41 PM", pickup: "Faculty of Science Café",
    items: [{ name: "Burger Set", qty: 1, price: 9.0 }] }),
  mk({ id: "ORD-2024-891", vendor: "Warung Pak Ali", customer: USER_NAME, mine: true, status: "delivered", date: "Today, 11:30 AM", total: 16, items: [{ name: "Nasi Lemak Special", qty: 1, price: 7.5 }, { name: "Teh Tarik", qty: 2, price: 2.5 }] }),
  mk({ id: "ORD-2024-876", vendor: "Café Seri UPM", customer: USER_NAME, mine: true, status: "delivered", date: "Yesterday, 7:15 PM", total: 23.5, items: [{ name: "Burger Set", qty: 1, price: 0 }, { name: "Orange Juice", qty: 1, price: 0 }] }),
  mk({ id: "ORD-2024-854", vendor: "Noodle House", customer: USER_NAME, mine: true, status: "cancelled", date: "28 Jun, 1:00 PM", total: 12, items: [{ name: "Wonton Mee", qty: 1, price: 0 }, { name: "Iced Lemon Tea", qty: 1, price: 0 }] }),
  mk({ id: "ORD-2024-823", vendor: "D'Canteen Bistro", customer: USER_NAME, mine: true, status: "delivered", date: "25 Jun, 6:45 PM", total: 19, items: [{ name: "Chicken Chop", qty: 1, price: 0 }, { name: "Sirap Bandung", qty: 1, price: 0 }] }),
  // Other customers of the cafe
  mk({ id: "ORD-2024-894", vendor: CAFE_NAME, customer: "Siti Hajar", status: "received", payment: "FPX", date: "Just now", address: "Kolej Pertama, Block A",
    items: [{ name: "Ayam Goreng Set", qty: 2, price: 5.5 }] }),
  mk({ id: "ORD-2024-897", vendor: CAFE_NAME, customer: "Daniel Lim", status: "created", paymentStatus: "awaiting", payment: "FPX", date: "Just now", address: "Fakulti Sains",
    items: [{ name: "Mee Goreng Mamak", qty: 1, price: 6.0 }] }),
  mk({ id: "ORD-2024-890", vendor: CAFE_NAME, customer: "Nurul Aisyah", status: "preparing", prep: 75, payment: "FPX", date: "5 min ago", address: "Pusat Kesihatan UPM", distance: "1.2 km", eta: "12 min",
    items: [{ name: "Mee Goreng Mamak", qty: 2, price: 6.0 }, { name: "Teh O Ais", qty: 1, price: 2.5 }] }),
  mk({ id: "ORD-2024-887", vendor: CAFE_NAME, customer: "Faiz Hakimi", status: "ready", prep: 100, date: "12 min ago", address: "Kolej Kedua, Block B",
    items: [{ name: "Ayam Goreng Set", qty: 3, price: 5.5 }, { name: "Roti Canai", qty: 2, price: 2.0 }] }),
  mk({ id: "ORD-2024-892", vendor: "Café Seri UPM", customer: "Aina Sofea", status: "received", stale: true, date: "6 min ago", pickup: "Faculty of Science Café", address: "Pusat Kesihatan UPM", distance: "1.2 km", eta: "12 min",
    items: [{ name: "Chicken Chop", qty: 1, price: 9.0 }] }),
].map((o) => withTotal(o as Order));

const seedNotifs: Notif[] = [
  { id: 1, orderId: "ORD-2024-893", type: "order", title: "Order being prepared", body: "Warung Pak Ali is preparing your order #ORD-2024-893.", time: "2 min ago", read: false },
  { id: 2, orderId: "ORD-2024-893", type: "tracking", title: "Runner assigned", body: "Haziq is assigned to order #ORD-2024-893 and is heading to the cafe.", time: "8 min ago", read: false },
  { id: 3, orderId: "ORD-2024-893", type: "order", title: "Order received", body: "Payment confirmed. Your order #ORD-2024-893 has been received by the cafe.", time: "12 min ago", read: true },
  { id: 4, orderId: "ORD-2024-891", type: "order", title: "Order delivered", body: "Your order #ORD-2024-891 from Warung Pak Ali has been delivered. Enjoy!", time: "Yesterday", read: true },
  { id: 5, orderId: "ORD-2024-854", type: "order", title: "Order cancelled", body: "Order #ORD-2024-854 from Noodle House was cancelled.", time: "28 Jun", read: true },
];

const seedChats: Record<string, ChatMsg[]> = {
  "ORD-2024-893": [
    { id: 1, from: "runner", text: "Assalamualaikum! I have been assigned to your order and I'm heading to Warung Pak Ali now.", time: "12:34 PM", state: "sent" },
    { id: 2, from: "user", text: "Great! I am at Block C, Level 2, Kolej Kelima. Side gate is open.", time: "12:35 PM", state: "sent" },
    { id: 3, from: "runner", text: "Noted! I'll message you once I have collected the food.", time: "12:36 PM", state: "sent" },
  ],
};

interface State {
  menu: MenuItem[]; cart: Record<number, number>;
  checkout: { location: string; notes: string; payment: PayMethod | "" };
  paymentAttempt?: PaymentAttempt; invalidPaymentInfo: boolean;
  cafePaymentAlerts: string[]; noRunnerDemo: boolean;
  rNotifs: Notif[]; pendingRNotifs: Notif[];
  orders: Order[]; notifs: Notif[]; pendingNotifs: Notif[]; chats: Record<string, ChatMsg[]>;
  net: Record<Portal, boolean>; gpsOn: boolean; failNextPayment: boolean; seq: number; uid: number;
}

const KEY = "putrago-proto-v3";
const initial = (): State => ({
  menu: seedMenu as MenuItem[], cart: { 1: 1, 3: 1 },
  checkout: { location: "Kolej Kelima, Block C, Room 214", notes: "", payment: "" },
  paymentAttempt: undefined, invalidPaymentInfo: false,
  cafePaymentAlerts: ["0013"], noRunnerDemo: false,
  orders: seedOrders, notifs: seedNotifs,
  rNotifs: [
    { id: 1, orderId: "ORD-2024-893", type: "tracking", title: "Delivery assignment accepted", body: "You accepted order #ORD-2024-893 from Warung Pak Ali.", time: "10 min ago", read: true },
    { id: 2, orderId: "ORD-2024-890", type: "order", title: "New delivery request", body: "Order #ORD-2024-890 from Warung Pak Ali needs a runner.", time: "5 min ago", read: false },
  ], pendingRNotifs: [], pendingNotifs: [], chats: seedChats,
  net: { student: true, vendor: true, runner: true }, gpsOn: true, failNextPayment: false, seq: 16, uid: 100,
});
let state: State = (() => {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw) as State;
      const additions = paymentDemoOrders.filter((demo) => !saved.orders.some((order) => order.id === demo.id || saved.paymentAttempt?.order.id === demo.id));
      return {
        ...initial(), ...saved, seq: Math.max(16, saved.seq),
        orders: [...additions, ...saved.orders],
        checkout: { ...saved.checkout, payment: saved.paymentAttempt ? saved.checkout.payment : "" },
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
export const resetDemo = () => set(() => initial());

// ── helpers ─────────────────────────────────────────────────
const patchOrder = (id: string, p: Partial<Order> | ((o: Order) => Partial<Order>)) =>
  set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...(typeof p === "function" ? p(o) : p) } : o)) }));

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

/** Place Order: saves the order as ORDER CREATED (payment pending) and opens the Confirm Payment screen. */
export function beginPayment() {
  const s = state;
  if (!s.checkout.payment || s.paymentAttempt?.step === "confirm" || s.paymentAttempt?.step === "processing") return;
  const items = Object.entries(s.cart).map(([id, qty]) => { const m = s.menu.find((x) => x.id === +id)!; return { name: m.name, qty, price: m.price }; });
  const id = String(s.seq).padStart(4, "0");
  const order = withTotal(mk({ id, vendor: CAFE_NAME, customer: USER_NAME, mine: true, status: "created", paymentStatus: "awaiting", items,
    address: s.checkout.location, notes: s.checkout.notes, payment: s.checkout.payment, date: `Today, ${now()}` }));
  set((st) => ({ orders: [order, ...st.orders], cart: {}, seq: Math.max(16, st.seq + 1), paymentAttempt: { order, step: "confirm" } }));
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
  window.setTimeout(finishPayment, Math.max(0, (state.paymentAttempt.due ?? 0) - Date.now()) + 10);
}
queuePaymentResult();

export function finishPayment() {
  const attempt = state.paymentAttempt;
  if (attempt?.step !== "processing" || !attempt.outcome || Date.now() < (attempt.due ?? 0)) return;
  const { id } = attempt.order;
  if (attempt.outcome !== "success") {
    // Order stays ORDER CREATED so the user can retry or cancel.
    patchOrder(id, { paymentStatus: "failed" });
    set(() => ({ paymentAttempt: { ...attempt, step: attempt.outcome! } }));
    return;
  }
  const patch: Partial<Order> = { paymentStatus: "confirmed", status: "received", date: `Today, ${now()}` };
  const order: Order = { ...attempt.order, ...patch };
  patchOrder(id, patch);
  set((s) => ({
    checkout: { ...s.checkout, payment: "" },
    cafePaymentAlerts: [id, ...s.cafePaymentAlerts.filter((orderId) => orderId !== id)],
    paymentAttempt: { ...attempt, order, step: "success", paidAt: new Date().toISOString() },
  }));
  notify(id, "order", "Order received", `Payment confirmed. Your order #${id} has been received by the cafe.`);
  rNotify(id, "order", "New delivery request", `Order #${id} is waiting for a runner.`);
}

export function leavePayment(clearMethod = false) {
  if (state.paymentAttempt?.step === "processing") return;
  set((s) => ({
    paymentAttempt: undefined,
    checkout: { ...s.checkout, payment: clearMethod ? "" : s.checkout.payment },
  }));
}

export function cancelOrder(id: string) {
  const o = state.orders.find((x) => x.id === id);
  if (!o || !canCancel(o)) return false;
  patchOrder(id, { status: "cancelled" });
  notify(id, "order", "Order cancelled", `Order #${id} was cancelled. ${o.paymentStatus === "confirmed" ? REFUND_NOTE : "You have not been charged."}`);
  return true;
}

// ── Cafe staff ──────────────────────────────────────────────
export function acceptOrder(id: string) {
  const o = state.orders.find((x) => x.id === id);
  if (!o || o.paymentStatus !== "confirmed" || o.status !== "received") return;
  patchOrder(id, { status: "preparing", prep: 0 });
  notify(id, "order", "Order being prepared", `${o.vendor} is preparing your order #${id}.`);
}
export function rejectOrder(id: string) {
  const o = state.orders.find((x) => x.id === id);
  if (!o) return;
  patchOrder(id, { status: "cancelled" });
  notify(id, "order", "Order cancelled", `The cafe could not accept order #${id}. ${o.paymentStatus === "confirmed" ? "Your payment will be refunded." : "You have not been charged."}`);
}
export const advancePrep = (id: string) => patchOrder(id, (o) => (o.status === "preparing" ? { prep: Math.min(100, o.prep + 25) } : {}));
export function markReady(id: string) {
  const o = state.orders.find((x) => x.id === id);
  if (!o || o.status !== "preparing" || o.prep < 100) return;
  patchOrder(id, { status: "ready" });
  // A4: no Runner available -> request waits in the queue and the UPM User is told about the delay.
  if (!o.runner && state.noRunnerDemo && o.mine) {
    patchOrder(id, { runnerDelayed: true });
    notify(id, "order", "Runner Assignment Delayed", `No Runner is currently available for Order #${id}. Your order is waiting for a Runner to accept the delivery request. We will notify you when a Runner is assigned.`);
  }
  if (o.runner) rNotify(id, "order", "Order ready for pickup", `Order #${id} is ready at ${o.vendor}.`);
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
export const runnerJobs = (s: State) => s.noRunnerDemo ? [] : s.orders.filter((o) => o.paymentStatus === "confirmed" && !o.runner && !o.declined && ["received", "preparing", "ready"].includes(o.status));
export const runnerActive = (s: State) => s.orders.filter((o) => o.runner === RUNNER_NAME && isActive(o));

export function acceptJob(id: string): "ok" | "unavailable" {
  const o = state.orders.find((x) => x.id === id);
  if (!o || o.stale || o.runner || !isActive(o)) {
    set((s) => ({ orders: s.orders.filter((x) => x.id !== id || !x.stale) }));
    rNotify(id, "order", "Delivery request unavailable", `Order #${id} was already accepted by another runner.`);
    return "unavailable";
  }
  patchOrder(id, { runner: RUNNER_NAME, pickupPos: 0.1, runnerDelayed: false });
  rNotify(id, "tracking", "Delivery assignment accepted", `You accepted order #${id} from ${o.vendor}.`);
  if (o.mine && o.runnerDelayed) notify(id, "tracking", "Runner Assigned", `A Runner has accepted Order #${id}. Your delivery will proceed shortly.`);
  else if (o.mine) notify(id, "tracking", "Runner assigned", `${RUNNER_NAME.split(" ")[0]} is assigned to order #${id} and is heading to the cafe.`);
  return "ok";
}
export const declineJob = (id: string) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, declined: true } : o)) }));
export function confirmPickup(id: string) {
  const o = state.orders.find((x) => x.id === id);
  if (!o || o.status !== "ready") return;
  patchOrder(id, { status: "transit", truePos: 0.05, progress: 0.05, locUpdatedAt: now(), pendingLoc: 0 });
  notify(id, "tracking", "Order in transit", `Your order #${id} has been collected and is on its way.`);
  rNotify(id, "tracking", "Order In Transit", `Pickup confirmed for order #${id}.`);
}
export function markDelivered(id: string) {
  patchOrder(id, { status: "delivered", date: `Today, ${now()}` });
  notify(id, "order", "Order delivered", `Your order #${id} has been delivered. Enjoy!`);
  rNotify(id, "order", "Order Delivered", `Order #${id} was delivered successfully.`);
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
