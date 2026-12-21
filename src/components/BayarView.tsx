"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { confirmOrder, fetchOrder, type Order } from "@/lib/panel-api";

const rupiah = (value: number) => `Rp${value.toLocaleString("id-ID")}`;

const statusCopy: Record<
  Order["status"],
  { label: string; pill: string; dot: string }
> = {
  pending: {
    label: "Menunggu pembayaran",
    pill: "bg-[#F59E0B]/10 text-[#FCD34D] border-[#F59E0B]/30",
    dot: "bg-[#FBBF24]",
  },
  review: {
    label: "Menunggu verifikasi",
    pill: "bg-[#3B82F6]/10 text-[#93C5FD] border-[#3B82F6]/30",
    dot: "bg-[#60A5FA]",
  },
  paid: {
    label: "Lunas",
    pill: "bg-[#22C55E]/10 text-[#86EFAC] border-[#22C55E]/30",
    dot: "bg-[#4ADE80]",
  },
};

const steps = ["Order dibuat", "Pembayaran", "Verifikasi", "Server aktif"];

function stepIndex(status: Order["status"]) {
  if (status === "pending") return 1;
  if (status === "review") return 2;
  return 3;
}

export function BayarView({ id }: { id: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    fetchOrder(id)
      .then((data) => {
        if (data) setOrder(data);
        else setError("Order tidak ditemukan.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function alreadyPaid() {
    setSending(true);
    const updated = await confirmOrder(id);
    if (updated) {
      setOrder(updated);
      setError(null);
    } else {
      setError("Gagal mengirim konfirmasi. Coba lagi.");
    }
    setSending(false);
  }

  async function copy(value: string, key: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      setCopied(null);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-bg px-5 py-16 text-fg">
        <div
          role="status"
          className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border border-line bg-surface px-6 py-12 text-center"
        >
          <Loader2 aria-hidden className="size-6 animate-spin text-[#22D3EE]" />
          <p className="text-sm text-muted">Memuat order…</p>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg px-5 py-16 text-fg">
        <div className="w-full max-w-md rounded-3xl border border-line bg-surface p-7 text-center">
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-[#F4645F]/15 text-[#FCA5A5]">
            <QrCode aria-hidden className="size-5" />
          </span>
          <h1 className="mt-4 text-xl font-semibold">Order tidak ditemukan</h1>
          <p className="mt-2 text-sm text-muted">
            {error ?? "Order ini tidak tersedia untuk akun Anda."}
          </p>
          <Link
            href="/vps"
            className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#06B6D4] px-5 text-sm font-semibold text-ink"
          >
            Kembali ke panel
          </Link>
        </div>
      </main>
    );
  }

  const status = statusCopy[order.status];
  const activeStep = stepIndex(order.status);

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px]"
        style={{
          background:
            "radial-gradient(55% 100% at 50% 0%, rgba(6,182,212,.14), transparent 70%)",
        }}
      />
      <header className="relative border-b border-white/[0.07]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <a href="/vps" className="inline-flex items-center gap-2.5 rounded-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/namahost-mark.svg"
              alt=""
              width={30}
              height={30}
              className="size-[30px] rounded-lg"
            />
            <span className="text-base font-semibold tracking-tight">
              NamaHost
            </span>
          </a>
          <span className="hidden items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-muted sm:inline-flex">
            <ShieldCheck aria-hidden className="size-3.5 text-[#4ADE80]" />
            Pembayaran demo · QRIS statis
          </span>
          <span className="inline-flex size-9 items-center justify-center rounded-full border border-line text-[#4ADE80] sm:hidden">
            <ShieldCheck aria-hidden className="size-4" />
            <span className="sr-only">Pembayaran demo QRIS statis</span>
          </span>
        </div>
      </header>

      <div className="relative mx-auto max-w-5xl px-5 py-8 sm:py-10">
        <Link
          href="/vps"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg text-sm text-muted transition hover:text-fg"
        >
          <ArrowLeft aria-hidden className="size-4" />
          Kembali ke panel
        </Link>

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
          {/* Ringkasan & status */}
          <div className="space-y-5">
            <section className="rounded-3xl border border-line bg-surface p-6 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#22D3EE]">
                    Checkout
                  </p>
                  <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-[28px]">
                    Pembayaran order
                  </h1>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    Scan QRIS, bayar sesuai nominal, lalu tekan tombol konfirmasi
                    di bawah.
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${status.pill}`}
                >
                  <span
                    aria-hidden
                    className={`size-1.5 rounded-full ${status.dot} ${
                      order.status === "review" ? "animate-pulse" : ""
                    }`}
                  />
                  {status.label}
                </span>
              </div>

              <ol className="mt-7 grid grid-cols-4 gap-2">
                {steps.map((label, index) => {
                  const done = index < activeStep;
                  const current = index === activeStep;
                  return (
                    <li key={label} className="min-w-0">
                      <div
                        aria-hidden
                        className={`h-1 rounded-full ${
                          done || current ? "bg-[#22D3EE]" : "bg-white/10"
                        }`}
                      />
                      <p
                        aria-current={current ? "step" : undefined}
                        className={`mt-2 flex items-center gap-1 text-[11px] leading-tight sm:text-xs ${
                          current
                            ? "font-semibold text-fg"
                            : done
                              ? "text-[#67E8F9]"
                              : "text-muted"
                        }`}
                      >
                        {done && (
                          <Check aria-hidden className="size-3 shrink-0" />
                        )}
                        {label}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </section>

            <section className="rounded-3xl border border-line bg-surface p-6 sm:p-7">
              <h2 className="text-sm font-semibold">Detail order</h2>
              <dl className="mt-4 divide-y divide-white/[0.07] text-sm">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">Order ID</dt>
                  <dd className="flex items-center gap-2">
                    <code className="rounded-lg bg-white/[0.06] px-2 py-1 font-mono text-xs">
                      {order.id}
                    </code>
                    <button
                      type="button"
                      aria-label="Salin ID order"
                      onClick={() => copy(order.id, "id")}
                      className="inline-flex size-9 items-center justify-center rounded-lg text-muted transition hover:bg-white/10 hover:text-fg"
                    >
                      {copied === "id" ? (
                        <Check aria-hidden className="size-4 text-[#4ADE80]" />
                      ) : (
                        <Copy aria-hidden className="size-4" />
                      )}
                    </button>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">Nama server</dt>
                  <dd className="text-right font-medium">{order.name}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">Paket</dt>
                  <dd className="text-right font-medium">{order.plan}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">Spesifikasi</dt>
                  <dd className="text-right">
                    {order.cpu} · {order.ram} · {order.disk}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">Lokasi</dt>
                  <dd className="text-right font-medium">{order.region}</dd>
                </div>
              </dl>

              {error && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl border border-[#F4645F]/30 bg-[#F4645F]/10 px-3 py-2.5 text-sm text-[#FCA5A5]"
                >
                  {error}
                </p>
              )}

              {order.status === "pending" && (
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={alreadyPaid}
                    disabled={sending}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#22D3EE] to-[#06B6D4] px-5 text-sm font-semibold text-ink shadow-[0_10px_30px_-12px_rgba(6,182,212,0.8)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {sending && (
                      <Loader2 aria-hidden className="size-4 animate-spin" />
                    )}
                    {sending ? "Mengirim…" : "Saya sudah bayar"}
                  </button>
                  <p className="mt-3 text-xs leading-relaxed text-muted">
                    Nominal tidak terisi otomatis pada QRIS statis. Pastikan Anda
                    memasukkan nominal yang sama persis.
                  </p>
                </div>
              )}

              {order.status === "review" && (
                <p className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#3B82F6]/25 bg-[#3B82F6]/10 px-4 py-3 text-sm text-[#BFDBFE]">
                  <Clock aria-hidden className="mt-0.5 size-4 shrink-0" />
                  Konfirmasi diterima. Admin akan memeriksa pembayaran Anda di
                  panel dan mengaktifkan server setelah terverifikasi.
                </p>
              )}

              {order.status === "paid" && (
                <p className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#22C55E]/25 bg-[#22C55E]/10 px-4 py-3 text-sm text-[#86EFAC]">
                  <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" />
                  Pembayaran lunas. VPS sudah dibuat dan tampil di panel Anda.
                </p>
              )}
            </section>
          </div>

          {/* Kartu pembayaran */}
          <aside className="h-fit rounded-3xl border border-[#22D3EE]/25 bg-surface p-5 shadow-[0_24px_70px_-40px_rgba(6,182,212,0.55)] sm:p-6">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
              Total pembayaran
            </p>
            <p className="mt-2 text-[32px] font-semibold leading-none tracking-tight tabular-nums">
              {rupiah(order.amount)}
            </p>
            <p className="mt-1.5 text-xs text-muted">ditagihkan per bulan</p>

            <div className="mt-5 rounded-2xl bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/qris.jpg"
                alt="QRIS pembayaran NamaHost"
                className="w-full rounded-xl"
              />
            </div>

            <ol className="mt-5 space-y-2.5 text-sm">
              {[
                "Buka aplikasi bank atau e-wallet yang mendukung QRIS.",
                "Scan kode di atas dan masukkan nominal sesuai total.",
                "Selesaikan pembayaran, lalu konfirmasi di halaman ini.",
              ].map((text, index) => (
                <li key={text} className="flex gap-2.5">
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#22D3EE]/15 text-[11px] font-semibold text-[#67E8F9]">
                    {index + 1}
                  </span>
                  <span className="leading-relaxed text-muted">{text}</span>
                </li>
              ))}
            </ol>

            <div className="mt-5 flex items-center gap-2 rounded-xl border border-line bg-white/[0.03] px-3 py-2.5 text-xs text-muted">
              <ShieldCheck aria-hidden className="size-4 shrink-0 text-[#4ADE80]" />
              Verifikasi manual oleh admin · data pembayaran fiktif
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
