"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";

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
    <main className="flex min-h-screen items-center justify-center bg-black px-5 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-line bg-surface p-7">
        <a href="/" className="text-lg font-semibold tracking-tight">
          NamaHost
        </a>
        <h1 className="mt-5 text-2xl font-semibold">Masuk ke NamaHost</h1>
        <p className="mt-1 text-sm text-muted">
          Panel latihan. Gunakan akun demo untuk melihat daftar VPS.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium">
            Email
            <input
              type="email"
              name="email"
              autoComplete="email"
              autoFocus
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="demo@namahost.test"
              className="mt-1.5 h-11 w-full rounded-xl border border-field-line bg-field px-3 text-sm font-normal text-fg outline-none placeholder:text-muted focus:border-accent"
            />
          </label>

          <label className="block text-sm font-medium">
            Password
            <span className="relative mt-1.5 block">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "login-error" : undefined}
                className="h-11 w-full rounded-xl border border-field-line bg-field px-3 pr-12 text-sm font-normal text-fg outline-none focus:border-accent"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-xl text-muted hover:text-fg"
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
              className="rounded-xl border border-[#F4645F]/40 bg-[#F4645F]/10 px-3 py-2 text-sm text-[#FCA5A5]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-accent px-5 text-sm font-semibold text-ink transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Memuat…" : "Masuk"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-muted">
          Belum punya akun?{" "}
          <a href="/register" className="underline hover:text-fg">
            Daftar
          </a>
        </p>
        <p className="mt-2 text-center text-xs text-muted">
          Proyek latihan, bukan situs komersial.{" "}
          <a href="/" className="underline hover:text-fg">
            Kembali ke beranda
          </a>
        </p>
      </div>
    </main>
  );
}
