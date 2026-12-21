import type { Vps, VpsStatus } from "@/components/panel/data";

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const response = await fetch(path, {
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      ...init,
    });
    if (
      response.status === 401 &&
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/login")
    ) {
      const next = window.location.pathname + window.location.search;
      window.location.href = `/login?next=${encodeURIComponent(next)}`;
      return null;
    }
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export function fetchVpsList() {
  return request<Vps[]>("/api/vps");
}

export function fetchVps(id: string) {
  return request<Vps>(`/api/vps/${id}`);
}

export function apiCreateVps(input: {
  name: string;
  plan: string;
  region: string;
  cpu: string;
  ram: string;
  disk: string;
}) {
  return request<Vps>("/api/vps", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function apiSetStatus(id: string, status: VpsStatus) {
  return request<Vps>(`/api/vps/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export type Me = { email: string; name?: string; admin: boolean };

export function fetchMe() {
  return request<Me>("/api/me");
}

export type OrderStatus = "pending" | "review" | "paid";

export type Order = {
  id: string;
  name: string;
  planId: string;
  plan: string;
  region: string;
  cpu: string;
  ram: string;
  disk: string;
  amount: number;
  status: OrderStatus;
  createdAt: string;
};

export function apiCreateOrder(input: {
  name: string;
  planId: string;
  region: string;
}) {
  return request<Order>("/api/orders", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function fetchOrders() {
  return request<Order[]>("/api/orders");
}

export function fetchOrder(id: string) {
  return request<Order>(`/api/orders/${id}`);
}

export function confirmOrder(id: string) {
  return request<Order>(`/api/orders/${id}/confirm`, { method: "POST" });
}

export function payOrder(id: string) {
  return request<Order>(`/api/orders/${id}/pay`, { method: "POST" });
}

export type PanelSettings = { hostname: string; timezone: string };

export function fetchSettings() {
  return request<PanelSettings>("/api/settings");
}

export function saveSettings(settings: PanelSettings) {
  return request<PanelSettings>("/api/settings", {
    method: "PUT",
    body: JSON.stringify(settings),
  });
}

export function resetDemo() {
  return request<{ reset: boolean }>("/api/reset", { method: "POST" });
}

export function logout() {
  return request<unknown>("/api/logout", { method: "POST" });
}

export type HostLive = {
  connected: boolean;
  error?: string;
  hostname?: string;
  os?: string;
  kernel?: string;
  uptimeSeconds?: number;
  load1?: number;
  cpuCores?: number;
  cpuUsagePct?: number;
  memTotalMB?: number;
  memUsedMB?: number;
  diskTotalGB?: number;
  diskUsedGB?: number;
  diskUsagePct?: number;
  updatedAt?: string;
};

export function fetchHostLive() {
  return request<HostLive>("/api/host/live");
}

export function apiRebootHost() {
  return request<{ scheduled: boolean }>("/api/host/reboot", { method: "POST" });
}
