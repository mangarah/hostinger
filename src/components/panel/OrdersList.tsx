"use client";

import { useEffect, useState } from "react";
import { fetchMe, fetchOrders, payOrder, type Order } from "@/lib/panel-api";

const statusLabel: Record<Order["status"], string> = {
  pending: "Menunggu bayar",
  review: "Menunggu verifikasi",
  paid: "Lunas",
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
      setOrders((list) => list.map((order) => (order.id === id ? updated : order)));
      onPaid();
    }
    setBusy(null);
  }

  if (orders.length === 0) return null;

  return (
    <section className="mb-5 rounded-3xl bg-white p-4" aria-label="Order pembayaran">
      <h2 className="text-sm font-semibold">Order pembayaran</h2>
      <ul className="mt-2 divide-y divide-[#EDEDF0]">
        {orders.map((order) => (
          <li key={order.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">
                {order.name} · {order.plan}
              </p>
              <p className="text-xs text-[#6B6B7B]">
                Rp{order.amount.toLocaleString("id-ID")} · {order.region} ·{" "}
                {statusLabel[order.status]}
              </p>
            </div>
            <a
              href={`/bayar/${order.id}`}
              className="inline-flex h-8 items-center rounded-xl px-3 text-sm font-medium text-[#673DE6] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] hover:bg-[#FAF8FF]"
            >
              Lihat
            </a>
            {admin && order.status === "review" && (
              <button
                type="button"
                onClick={() => pay(order.id)}
                disabled={busy === order.id}
                className="inline-flex h-8 items-center rounded-xl bg-[#15803D] px-3 text-sm font-semibold text-white hover:bg-[#166534] disabled:opacity-60"
              >
                {busy === order.id ? "Memproses…" : "Tandai lunas"}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
