"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { AuthShell } from "./AuthShell";
import { GoogleAuthButton, googleErrorMessage } from "./GoogleAuthButton";

function passwordScore(value: string) {
  if (!value) return 0;
  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value) && /[^a-zA-Z0-9]/.test(value)) score += 1;
  return score;
}

const strengthLabels = ["Terlalu pendek", "Cukup", "Baik", "Kuat", "Sangat kuat"];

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
    const code = new URLSearchParams(window.location.search).get("error");
    if (code) setError(googleErrorMessage(code));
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

  const score = passwordScore(password);
  const tooShort = password.length > 0 && password.length < 8;

  return (
    <AuthShell
      title="Buat akun Hostinger"
      description="Daftar untuk memesan VPS dan mengelola server Anda di panel."
    >
      <GoogleAuthButton />
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-medium">
          Nama
          <div className="relative mt-1.5">
            <User
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
            <input
              type="text"
              name="name"
              autoComplete="name"
              autoFocus
              required
              placeholder="Nama lengkap"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-11 w-full rounded-xl border border-field-line bg-field pl-10 pr-3 text-sm font-normal text-fg outline-none transition placeholder:text-muted/70 focus:border-accent"
            />
          </div>
        </label>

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
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-describedby="password-hint"
              aria-invalid={tooShort ? true : undefined}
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
          <span id="password-hint" className="mt-2 block font-normal">
            <span className="flex gap-1" aria-hidden>
              {[0, 1, 2, 3].map((index) => (
                <span
                  key={index}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    password.length === 0
                      ? "bg-white/10"
                      : index < Math.max(1, score)
                        ? score >= 3
                          ? "bg-[#4ADE80]"
                          : "bg-[#A78BFA]"
                        : "bg-white/10"
                  }`}
                />
              ))}
            </span>
            <span className="mt-1.5 block text-xs text-muted">
              Minimal 8 karakter
              {password.length > 0 && (
                <>
                  {" · "}
                  <span className={tooShort ? "text-[#FCA5A5]" : "text-fg"}>
                    {tooShort ? "terlalu pendek" : strengthLabels[score]}
                  </span>
                </>
              )}
            </span>
          </span>
        </label>

        {error && (
          <p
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
          className="group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#673DE6] px-5 text-sm font-semibold text-white shadow-[0_10px_30px_-12px_rgba(103,61,230,0.7)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 aria-hidden className="size-4 animate-spin" />
              Memproses…
            </>
          ) : (
            <>
              Daftar
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
              />
            </>
          )}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Sudah punya akun?{" "}
        <a
          href="/login"
          className="font-semibold text-[#A78BFA] underline-offset-4 hover:underline"
        >
          Masuk
        </a>
      </p>
    </AuthShell>
  );
}
