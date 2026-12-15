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
