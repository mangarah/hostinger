"use client";

import { useEffect, useState } from "react";
import { promo } from "@/data/content";

const target = new Date(promo.endsAt).getTime();

export function Countdown() {
  // Sengaja null sampai mount: SSR merender "--", jadi tidak ada hydration mismatch (F5).
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  if (now === null) {
    return (
      <span className="rounded-md bg-black/10 px-2 py-1 font-semibold tabular-nums">
        --
      </span>
    );
  }

  const remaining = target - now;
  if (remaining <= 0) {
    return <span className="font-semibold">Promo berakhir</span>;
  }

  const days = Math.floor(remaining / 86_400_000);
  const hours = Math.floor((remaining % 86_400_000) / 3_600_000);
  const minutes = Math.floor((remaining % 3_600_000) / 60_000);
  const box = "rounded-md bg-black/10 px-2 py-1 font-semibold tabular-nums";

  return (
    <span className="flex items-center gap-1 font-semibold">
      <span className="sr-only">
        Sisa waktu {days} hari {hours} jam {minutes} menit
      </span>
      <span aria-hidden className={box}>{days}h</span>
      <span aria-hidden className={box}>{hours}j</span>
      <span aria-hidden className={box}>{minutes}m</span>
    </span>
  );
}
