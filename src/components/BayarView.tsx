"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { confirmOrder, fetchOrder, type Order } from "@/lib/panel-api";

const rupiah = (value: number) => `Rp${value.toLocaleString("id-ID")}`;

const statusCopy: Record<Order["status"], { label: string; tone: string }> = {
  pending: { label: "Menunggu pembayaran", tone: "bg-[#FFFBEB] text-[#92400E]" },
  review: { label: "Menunggu verifikasi", tone: "bg-[#EFF6FF] text-[#1D4ED8]" },
  paid: { label: "Lunas", tone: "bg-[#F0FDF4] text-[#15803D]" },
};

export function BayarView({ id }: { id: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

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
    if (updated) setOrder(updated);
    else setError("Gagal mengirim konfirmasi. Coba lagi.");
    setSending(false);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F5F5F6] px-5 py-16 text-[#18181A]">
        <p role="status">Memuat order…</p>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="min-h-screen bg-[#F5F5F6] px-5 py-16 text-[#18181A]">
        <div className="mx-auto max-w-md rounded-3xl bg-white p-6">
          <h1 className="text-xl font-semibold">Order tidak ditemukan</h1>
          <p className="mt-2 text-sm text-[#6B6B7B]">{error}</p>
          <Link href="/vps" className="mt-4 inline-block text-[#673DE6] underline">
            Kembali ke panel
          </Link>
        </div>
      </main>
    );
  }

  const status = statusCopy[order.status];

  return (
    <main className="min-h-screen bg-[#F5F5F6] px-5 py-10 text-[#18181A] sm:py-16">
      <div className="mx-auto grid max-w-3xl gap-5 rounded-3xl bg-white p-6 sm:grid-cols-[1fr_260px] sm:p-8">
        <div>
          <a href="/vps" className="text-sm font-medium text-[#673DE6]">
            ← Kembali ke panel
          </a>
          <h1 className="mt-3 text-2xl font-semibold">Pembayaran order</h1>
          <p className="mt-1 text-sm text-[#6B6B7B]">
            Scan QRIS di samping, bayar sesuai nominal, lalu tekan tombol konfirmasi.
          </p>

          <dl className="mt-5 space-y-2 rounded-2xl bg-[#F5F5F6] p-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-[#6B6B7B]">Order</dt>
              <dd className="font-mono text-xs">{order.id}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[#6B6B7B]">Server</dt>
              <dd>{order.name}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[#6B6B7B]">Paket</dt>
              <dd>
                {order.plan} · {order.cpu} · {order.ram} · {order.disk}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[#6B6B7B]">Lokasi</dt>
              <dd>{order.region}</dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-[#E4E4E9] pt-2 text-base font-semibold">
              <dt>Total / bulan</dt>
              <dd>{rupiah(order.amount)}</dd>
            </div>
          </dl>

          <p className={`mt-4 inline-flex rounded-full px-3 py-1 text-sm font-medium ${status.tone}`}>
            {status.label}
          </p>

          {order.status === "pending" && (
            <button
              type="button"
              onClick={alreadyPaid}
              disabled={sending}
              className="mt-4 flex h-11 w-full items-center justify-center rounded-xl bg-[#673DE6] px-4 text-sm font-semibold text-white hover:bg-[#5B34CF] disabled:opacity-60"
            >
              {sending ? "Mengirim…" : "Saya sudah bayar"}
            </button>
          )}

          {order.status === "review" && (
            <p className="mt-4 rounded-xl bg-[#EFF6FF] px-3 py-2 text-sm text-[#1D4ED8]">
              Konfirmasi diterima. Admin akan memverifikasi pembayaran di panel VPS.
            </p>
          )}

          {order.status === "paid" && (
            <p className="mt-4 rounded-xl bg-[#F0FDF4] px-3 py-2 text-sm text-[#15803D]">
              Pembayaran lunas. VPS sudah dibuat dan tampil di panel.
            </p>
          )}

          <p className="mt-4 text-xs text-[#6B6B7B]">
            QRIS statis: verifikasi pembayaran dilakukan manual. Nominal tidak
            terisi otomatis, pastikan Anda memasukkan nominal yang sama.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E4E9] p-3 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/qris.jpg"
            alt="QRIS pembayaran NamaHost"
            className="w-full rounded-xl"
          />
          <p className="mt-2 text-xs text-[#6B6B7B]">
            Scan dengan aplikasi bank atau e-wallet yang mendukung QRIS.
          </p>
        </div>
      </div>
    </main>
  );
}
