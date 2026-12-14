import { ArrowRight } from "lucide-react";
import { promo } from "@/data/content";
import { Countdown } from "./Countdown";

export function PromoBar() {
  return (
    <div className="promo-surface bg-promo text-ink">
      <div className="mx-auto flex min-h-11 max-w-[1200px] flex-wrap items-center justify-center gap-x-4 gap-y-1 px-5 py-1 text-sm font-medium">
        <span>{promo.text}</span>
        <Countdown />
        <a
          href={promo.href}
          className="inline-flex min-h-11 items-center gap-1 underline underline-offset-4"
        >
          {promo.linkLabel}
          <ArrowRight aria-hidden className="size-4" />
        </a>
      </div>
    </div>
  );
}
