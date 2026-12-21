"use client";

import { useEffect, useState } from "react";

export function googleErrorMessage(code: string): string {
  switch (code) {
    case "google_cancelled":
      return "Login dengan Google dibatalkan.";
    case "google_unconfigured":
      return "Login dengan Google belum tersedia.";
    case "google_unverified":
      return "Email Google Anda belum terverifikasi.";
    case "google_invalid_state":
      return "Sesi login Google kedaluwarsa. Silakan coba lagi.";
    default:
      return "Login dengan Google gagal. Silakan coba lagi.";
  }
}

function safeNext(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/vps";
}

export function GoogleAuthButton() {
  const [enabled, setEnabled] = useState(false);
  const [next, setNext] = useState("/vps");

  useEffect(() => {
    setNext(safeNext());
    let alive = true;
    fetch("/api/auth/providers", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { google?: boolean } | null) => {
        if (alive) setEnabled(Boolean(data?.google));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <a
        href={`/api/auth/google?next=${encodeURIComponent(next)}`}
        className="mt-6 flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl bg-white px-4 text-sm font-semibold text-[#18181A] shadow-[0_1px_2px_rgba(16,24,40,0.08)] transition hover:bg-white/90"
      >
        <svg viewBox="0 0 48 48" aria-hidden className="size-[18px] shrink-0">
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
        </svg>
        Lanjut dengan Google
      </a>
      <div className="my-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-muted">
        <span aria-hidden className="h-px flex-1 bg-line" />
        atau
        <span aria-hidden className="h-px flex-1 bg-line" />
      </div>
    </>
  );
}
