import { ShieldCheck } from "lucide-react";
import { hero } from "@/data/content";
import { Button } from "./ui/Button";
import { DomainSearch } from "./DomainSearch";

export function Hero() {
  return (
    <section id="atas" className="relative overflow-hidden">
      <div
        aria-hidden
        className="hero-glow pointer-events-none absolute inset-x-0 bottom-0 h-2/3"
      />
      <div className="relative mx-auto max-w-[1200px] px-5 pb-16 pt-12 text-center sm:pt-16">
        <DomainSearch />

        <span className="mt-8 inline-flex items-center gap-2 rounded-full border border-line bg-white/5 px-3 py-1 text-xs font-semibold text-accent">
          {hero.badge}
        </span>
        <h1 className="mx-auto mt-4 max-w-4xl text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-[68px]">
          {hero.title}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base text-muted sm:text-lg">
          {hero.text}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button href={hero.primary.href}>{hero.primary.label}</Button>
          <Button href={hero.secondary.href} variant="ghost">
            {hero.secondary.label}
          </Button>
        </div>
        <p className="mt-5 inline-flex items-center gap-2 text-sm text-muted">
          <ShieldCheck aria-hidden className="size-4 text-accent" />
          {hero.note}
        </p>
      </div>
    </section>
  );
}
