"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { AuthShell } from "./AuthShell";

function safeNext(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/vps";
}

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/me", { cache: "no-store" })
      .then((res) => {
        if (alive && res.ok) window.location.assign(safeNext());
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  function fillDemo() {
    setEmail("demo@namahost.test");
    setPassword("namahost123");
    setError(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        window.location.assign(safeNext());
        return;
      }
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Email atau password salah.");
    } catch {
      setError("Tidak bisa terhubung ke server. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Masuk ke NamaHost"
      description="Panel latihan. Gunakan akun demo untuk melihat daftar VPS dan pesanan."
    >
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-white/[0.03] px-4 py-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-fg">Akun demo</p>
          <p className="mt-0.5 truncate font-mono text-[11px] text-muted">
            demo@namahost.test · namahost123
          </p>
        </div>
        <button
          type="button"
          onClick={fillDemo}
          className="inline-flex h-9 shrink-0 items-center rounded-xl border border-field-line bg-field px-3 text-xs font-semibold text-fg transition hover:border-accent hover:bg-accent/10"
        >
          Gunakan
        </button>
      </div>

      <form onSubmit={submit} className="mt-5 space-y-4">
        <label className="block text-sm font-medium">
          Email
          <div className="relative mt-1.5">
            <Mail
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
            <input
              type="email"
              name="email"
              autoComplete="email"
              autoFocus
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@email.com"
              className="h-11 w-full rounded-xl border border-field-line bg-field pl-10 pr-3 text-sm font-normal text-fg outline-none transition placeholder:text-muted/70 focus:border-accent"
            />
          </div>
        </label>

        <label className="block text-sm font-medium">
          Password
          <span className="relative mt-1.5 block">
            <Lock
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "login-error" : undefined}
              className="h-11 w-full rounded-xl border border-field-line bg-field pl-10 pr-12 text-sm font-normal text-fg outline-none transition focus:border-accent"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-xl text-muted transition hover:text-fg"
            >
              {showPassword ? (
                <EyeOff aria-hidden className="size-4" />
              ) : (
                <Eye aria-hidden className="size-4" />
              )}
            </button>
          </span>
        </label>

        {error && (
          <p
            id="login-error"
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-[#F4645F]/40 bg-[#F4645F]/10 px-3 py-2.5 text-sm text-[#FCA5A5]"
          >
            <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#06B6D4] px-5 text-sm font-semibold text-ink shadow-[0_10px_30px_-12px_rgba(6,182,212,0.8)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 aria-hidden className="size-4 animate-spin" />
              Memuat…
            </>
          ) : (
            <>
              Masuk
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
              />
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Belum punya akun?{" "}
        <a
          href="/register"
          className="font-semibold text-[#22D3EE] underline-offset-4 hover:underline"
        >
          Daftar
        </a>
      </p>
      <p className="mt-2 text-center text-xs text-muted">
        Proyek latihan, bukan situs komersial.
      </p>
    </AuthShell>
  );
}
