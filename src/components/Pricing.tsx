import { CircleX, Gift, Headphones, ShieldCheck } from "lucide-react";
import { pricing } from "@/data/content";
import { Button } from "./ui/Button";
import { FeatureGroup } from "./FeatureGroup";

export function Pricing() {
  return (
    <section id="harga" className="bg-[#F5F5F6] text-[#18181A]">
      <div className="mx-auto max-w-[1200px] px-5 py-14 lg:py-24">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold text-[#673DE6]">Harga &amp; paket</p>
          <h2 className="mt-2 text-3xl font-medium sm:text-4xl lg:text-5xl">
            {pricing.heading}
          </h2>
          <p className="mt-3 text-[#5A5A66]">{pricing.text}</p>

          <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-[#3F3F4E]">
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck aria-hidden className="size-4 text-[#673DE6]" />
              Garansi 30 hari uang kembali
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Headphones aria-hidden className="size-4 text-[#673DE6]" />
              Dukungan 24/7
            </li>
            <li className="inline-flex items-center gap-1.5">
              <CircleX aria-hidden className="size-4 text-[#673DE6]" />
              Batal kapan saja
            </li>
          </ul>
        </header>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {pricing.cards.map((card) => {
            const featured = Boolean(card.featured);
            return (
              <article
                key={card.id}
                className={`flex flex-col rounded-[24px] p-6 ${
                  featured
                    ? "bg-[#100C11] text-[#F8F9FA]"
                    : "bg-white text-[#18181A]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="sr-only">{card.name}</span>
                  <span className="ml-auto rounded-full bg-[#E11D48] px-2.5 py-1 text-[11px] font-bold text-white">
                    {card.discount}
                  </span>
                </div>

                <h3 className="mt-3 text-xl font-semibold">{card.name}</h3>
                <p
                  className={`mt-1 text-sm ${
                    featured ? "text-white/70" : "text-[#5A5A66]"
                  }`}
                >
                  {card.desc}
                </p>

                <p
                  className={`mt-5 text-sm line-through ${
                    featured ? "text-white/50" : "text-[#5A5A66]"
                  }`}
                >
                  {card.oldPrice}
                </p>
                <p className="text-4xl font-bold tracking-tight">
                  {card.price}
                  <span
                    className={`ml-1 text-sm font-normal ${
                      featured ? "text-white/50" : "text-[#5A5A66]"
                    }`}
                  >
                    /bulan
                  </span>
                </p>

                <a
                  href="#bandingkan"
                  className={`mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl text-sm font-semibold transition ${
                    featured
                      ? "bg-[#673DE6] text-white hover:bg-[#5B34CF]"
                      : "border border-[#673DE6] text-[#673DE6] hover:bg-[#F5F0FF]"
                  }`}
                >
                  {card.cta}
                </a>
                <p
                  className={`mt-2 text-xs leading-snug ${
                    featured ? "text-white/50" : "text-[#5A5A66]"
                  }`}
                >
                  {card.terms}
                </p>

                <hr
                  className={`my-4 border-t ${
                    featured ? "border-white/10" : "border-[#EDEDF0]"
                  }`}
                />

                <p
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm ${
                    featured ? "bg-[#1C1C22]" : "bg-[#F5F5F6]"
                  }`}
                >
                  <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-[#E11D48] text-white">
                    <Gift aria-hidden className="size-4" />
                  </span>
                  {card.promo}
                </p>

                <div className="mt-5 space-y-4">
                  {card.groups.map((group) => (
                    <FeatureGroup
                      key={group.title}
                      group={group}
                      tone={featured ? "dark" : "light"}
                    />
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-8 text-center text-sm text-[#5A5A66]">
          Butuh kapasitas lain?{" "}
          <a
            href="#bandingkan"
            className="inline-flex min-h-11 items-center font-semibold text-[#673DE6] underline underline-offset-4"
          >
            Bandingkan semua paket
          </a>
        </p>
      </div>
    </section>
  );
}
