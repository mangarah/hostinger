"use client";

import { useEffect, useState } from "react";
import { CreditCard, ReceiptText } from "lucide-react";
import { fetchMe, fetchOrders, payOrder, type Order } from "@/lib/panel-api";
import { rupiah } from "./data";

const statusStyles: Record<Order["status"], { label: string; pill: string }> = {
  pending: {
    label: "Menunggu bayar",
    pill: "bg-[#FFFAEB] text-[#B54708]",
  },
  review: {
    label: "Menunggu verifikasi",
    pill: "bg-[#EFF8FF] text-[#175CD3]",
  },
  paid: {
    label: "Lunas",
    pill: "bg-[#ECFDF3] text-[#067647]",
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
      className="mb-5 rounded-3xl bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ring-1 ring-black/[0.05] sm:p-5"
    >
      <div className="flex items-center gap-2.5">
        <span className="inline-flex size-8 items-center justify-center rounded-xl bg-[#F2EFFE] text-[#673DE6]">
          <ReceiptText aria-hidden className="size-4" />
        </span>
        <div>
          <h2 className="text-sm font-semibold">Order pembayaran</h2>
          <p className="text-xs text-[#6B6B7B]">
            {orders.length} order · selesaikan pembayaran untuk mengaktifkan VPS
          </p>
        </div>
      </div>

      <ul className="mt-3 divide-y divide-[#EDEDF0]">
        {orders.map((order) => {
          const status = statusStyles[order.status];
          return (
            <li
              key={order.id}
              className="flex flex-wrap items-center gap-3 py-3 text-sm"
            >
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#F5F5F6] text-[#6B6B7B]">
                <CreditCard aria-hidden className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {order.name} · {order.plan}
                </p>
                <p className="mt-0.5 text-xs text-[#6B6B7B]">
                  <span className="font-medium text-[#3F3F4E]">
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
                className="inline-flex h-9 items-center rounded-xl px-3.5 text-sm font-semibold text-[#5B34CF] ring-1 ring-black/[0.08] transition hover:bg-[#FAF8FF]"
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
