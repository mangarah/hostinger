"use client";

import { useEffect, useState } from "react";
import { CreditCard, ReceiptText } from "lucide-react";
import { fetchMe, fetchOrders, payOrder, type Order } from "@/lib/panel-api";
import { rupiah } from "./data";

const statusStyles: Record<Order["status"], { label: string; pill: string }> = {
  pending: {
    label: "Menunggu bayar",
    pill: "bg-[#F59E0B]/15 text-[#FCD34D]",
  },
  review: {
    label: "Menunggu verifikasi",
    pill: "bg-[#3B82F6]/15 text-[#93C5FD]",
  },
  paid: {
    label: "Lunas",
    pill: "bg-[#22C55E]/15 text-[#86EFAC]",
  },
};

export function OrdersList({ onPaid }: { onPaid: () => void }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [admin, setAdmin] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchMe().then((me) => {
      if (alive && me) setAdmin(me.admin);
    });
    fetchOrders().then((list) => {
      if (alive && list) setOrders(list);
    });
    return () => {
      alive = false;
    };
  }, []);

  async function pay(id: string) {
    setBusy(id);
    const updated = await payOrder(id);
    if (updated) {
      setOrders((list) =>
        list.map((order) => (order.id === id ? updated : order)),
      );
      onPaid();
    }
    setBusy(null);
  }

  if (orders.length === 0) return null;

  return (
    <section
      aria-label="Order pembayaran"
      className="mb-5 rounded-3xl border border-white/10 bg-[#171421] p-4 sm:p-5"
    >
      <div className="flex items-center gap-2.5">
        <span className="inline-flex size-8 items-center justify-center rounded-xl bg-[#673DE6]/20 text-[#C2B4FF]">
          <ReceiptText aria-hidden className="size-4" />
        </span>
        <div>
          <h2 className="text-sm font-semibold">Order pembayaran</h2>
          <p className="text-xs text-white/55">
            {orders.length} order · selesaikan pembayaran untuk mengaktifkan VPS
          </p>
        </div>
      </div>

      <ul className="mt-3 divide-y divide-white/10">
        {orders.map((order) => {
          const status = statusStyles[order.status];
          return (
            <li
              key={order.id}
              className="flex flex-wrap items-center gap-3 py-3 text-sm"
            >
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-white/60">
                <CreditCard aria-hidden className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {order.name} · {order.plan}
                </p>
                <p className="mt-0.5 text-xs text-white/55">
                  <span className="font-medium text-white/80">
                    {rupiah(order.amount)}
                  </span>{" "}
                  · {order.region} ·{" "}
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${status.pill}`}
                  >
                    {status.label}
                  </span>
                </p>
              </div>
              <a
                href={`/bayar/${order.id}`}
                className="inline-flex h-9 items-center rounded-xl px-3.5 text-sm font-semibold text-[#C2B4FF] ring-1 ring-white/15 transition hover:bg-white/[0.06]"
              >
                Lihat
              </a>
              {admin && order.status === "review" && (
                <button
                  type="button"
                  onClick={() => pay(order.id)}
                  disabled={busy === order.id}
                  className="inline-flex h-9 items-center rounded-xl bg-[#15803D] px-3.5 text-sm font-semibold text-white transition hover:bg-[#166534] disabled:opacity-60"
                >
                  {busy === order.id ? "Memproses…" : "Tandai lunas"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
