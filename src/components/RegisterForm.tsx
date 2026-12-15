"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/me", { cache: "no-store" })
      .then((res) => {
        if (alive && res.ok) window.location.assign("/vps");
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
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      if (res.ok) {
        window.location.assign("/vps");
        return;
      }
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? "Gagal membuat akun.");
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
        <h1 className="mt-5 text-2xl font-semibold">Daftar akun</h1>
        <p className="mt-1 text-sm text-muted">
          Buat akun untuk memesan VPS dan melihat panel Anda.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium">
            Nama
            <input
              type="text"
              name="name"
              autoComplete="name"
              autoFocus
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-field-line bg-field px-3 text-sm font-normal text-fg outline-none focus:border-accent"
            />
          </label>

          <label className="block text-sm font-medium">
            Email
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@email.com"
              className="mt-1.5 h-11 w-full rounded-xl border border-field-line bg-field px-3 text-sm font-normal text-fg outline-none placeholder:text-muted focus:border-accent"
            />
          </label>

          <label className="block text-sm font-medium">
            Password
            <span className="relative mt-1.5 block">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-describedby="password-hint"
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
            <span id="password-hint" className="mt-1 block text-xs font-normal text-muted">
              Minimal 8 karakter.
            </span>
          </label>

          {error && (
            <p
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
            {loading ? "Memproses…" : "Daftar"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-muted">
          Sudah punya akun?{" "}
          <a href="/login" className="underline hover:text-fg">
            Masuk
          </a>
        </p>
      </div>
    </main>
  );
}
