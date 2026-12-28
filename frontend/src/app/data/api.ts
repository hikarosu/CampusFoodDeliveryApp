// Thin HTTP client for the PutraGo Spring Boot backend (Oracle-backed).
// Base URL can be overridden with VITE_API_BASE if the backend runs elsewhere.

export const API_BASE = ((import.meta.env.VITE_API_BASE as string | undefined) ?? "http://localhost:8080/api").replace(/\/$/, "");

export interface ApiOrderItem {
  name: string;
  qty: number;
  price: number;
}

export type ApiOrderStatus = "created" | "received" | "preparing" | "ready" | "transit" | "delivered" | "cancelled";
export type ApiPaymentStatus = "awaiting" | "confirmed" | "failed";

export interface ApiOrder {
  id: string;
  vendor: string;
  customer: string;
  items: ApiOrderItem[];
  deliveryFee: number;
  total: number;
  address: string;
  notes: string;
  payment: string;
  paymentStatus: ApiPaymentStatus;
  status: ApiOrderStatus;
  prep: number;
  runner: string | null;
  date: string;
  runnerDelayed: boolean;
}

export interface CreateOrderPayload {
  customerName: string;
  cafeName: string;
  deliveryAddress: string;
  notes: string;
  paymentMethod: string;
  deliveryFee: number;
  items: { name: string; quantity: number; unitPrice: number }[];
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body?.message) message = body.message;
      else if (body?.error) message = body.error;
    } catch {
      /* non-JSON error body */
    }
    const error = new Error(message) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
  return response.json() as Promise<T>;
}

const id = (orderId: string) => encodeURIComponent(orderId);

export const api = {
  listOrders: () => request<ApiOrder[]>("/orders"),
  createOrder: (payload: CreateOrderPayload) =>
    request<ApiOrder>("/orders", { method: "POST", body: JSON.stringify(payload) }),
  cancelOrder: (orderId: string) => request<ApiOrder>(`/orders/${id(orderId)}/cancel`, { method: "POST" }),
  rejectOrder: (orderId: string) => request<ApiOrder>(`/orders/${id(orderId)}/reject`, { method: "POST" }),
  acceptOrder: (orderId: string) => request<ApiOrder>(`/orders/${id(orderId)}/accept`, { method: "POST" }),
  advancePrep: (orderId: string) => request<ApiOrder>(`/orders/${id(orderId)}/progress`, { method: "POST" }),
  markReady: (orderId: string, noRunner: boolean) =>
    request<ApiOrder>(`/orders/${id(orderId)}/ready`, { method: "POST", body: JSON.stringify({ noRunner }) }),
  acceptDelivery: (orderId: string, runnerName: string) =>
    request<ApiOrder>(`/orders/${id(orderId)}/accept-delivery`, {
      method: "POST",
      body: JSON.stringify({ runnerName }),
    }),
  pickup: (orderId: string) => request<ApiOrder>(`/orders/${id(orderId)}/pickup`, { method: "POST" }),
  deliver: (orderId: string) => request<ApiOrder>(`/orders/${id(orderId)}/deliver`, { method: "POST" }),
  pay: (orderId: string, method: string, outcome: "success" | "failed" | "invalid") =>
    request<ApiOrder>("/payments", {
      method: "POST",
      body: JSON.stringify({ orderId, method, outcome }),
    }),
};
