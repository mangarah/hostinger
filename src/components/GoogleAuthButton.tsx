"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";

type GoogleAccounts = {
  accounts: {
    id: {
      initialize: (config: Record<string, unknown>) => void;
      renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleAccounts;
  }
}

let gisPromise: Promise<void> | null = null;

function loadGis(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gisPromise) return gisPromise;
  gisPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]',
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("gagal memuat GIS")), {
        once: true,
      });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gisPromise = null;
      reject(new Error("gagal memuat GIS"));
    };
    document.head.appendChild(script);
  });
  return gisPromise;
}

export function googleErrorMessage(code: string): string {
  switch (code) {
    case "google_cancelled":
      return "Login dengan Google dibatalkan.";
    case "google_unconfigured":
      return "Login dengan Google belum tersedia.";
    case "google_unverified":
      return "Email Google Anda belum terverifikasi.";
    default:
      return "Login dengan Google gagal. Silakan coba lagi.";
  }
}

function safeNext(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/vps";
}

export function GoogleAuthButton() {
  const [clientId, setClientId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef("/vps");

  useEffect(() => {
    nextRef.current = safeNext();
    let alive = true;
    fetch("/api/auth/providers", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { google?: boolean; googleClientId?: string } | null) => {
        if (alive && data?.google && data.googleClientId) {
          setClientId(data.googleClientId);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;

    async function handleCredential(credential: string) {
      setBusy(true);
      setError(null);
      try {
        const res = await fetch("/api/auth/google", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ credential }),
        });
        if (res.ok) {
          window.location.assign(nextRef.current);
          return;
        }
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error ?? "Login dengan Google gagal. Silakan coba lagi.");
      } catch {
        setError("Tidak bisa terhubung ke server. Coba lagi.");
      } finally {
        setBusy(false);
      }
    }

    loadGis()
      .then(() => {
        if (cancelled || !containerRef.current || !window.google?.accounts?.id) return;
        const el = containerRef.current;
        const width = Math.max(200, Math.min(360, el.clientWidth || 340));
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response: { credential?: string }) => {
            if (!response.credential) {
              setError("Login dengan Google dibatalkan.");
              return;
            }
            void handleCredential(response.credential);
          },
          ux_mode: "popup",
          context: "signin",
          auto_select: false,
        });
        el.innerHTML = "";
        window.google.accounts.id.renderButton(el, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "pill",
          logo_alignment: "center",
          width,
          locale: "id",
        });
      })
      .catch(() => {
        if (!cancelled) setError("Gagal memuat layanan login Google.");
      });

    return () => {
      cancelled = true;
    };
  }, [clientId]);

  if (!clientId) return null;

  return (
    <>
      <div className="relative mt-6 flex min-h-11 w-full items-center justify-center rounded-full bg-white text-[#18181A]">
        <div ref={containerRef} className="flex w-full justify-center" />
        {busy && (
          <span className="absolute inset-0 flex items-center justify-center gap-2 rounded-full bg-white text-sm font-semibold text-[#18181A]">
            <Loader2 aria-hidden className="size-4 animate-spin" />
            Memproses…
          </span>
        )}
      </div>
      {error && (
        <p
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-xl border border-[#F4645F]/40 bg-[#F4645F]/10 px-3 py-2.5 text-sm text-[#FCA5A5]"
        >
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
      <div className="my-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-muted">
        <span aria-hidden className="h-px flex-1 bg-line" />
        atau
        <span aria-hidden className="h-px flex-1 bg-line" />
      </div>
    </>
  );
}
