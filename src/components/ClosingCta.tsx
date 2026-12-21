import { closing } from "@/data/content";
import { Button } from "./ui/Button";

export function ClosingCta() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-14 lg:py-20">
      <div className="accent-surface relative overflow-hidden rounded-[28px] border border-line bg-[linear-gradient(135deg,#4C2DB3,#673DE6)] px-6 py-14 text-center sm:px-12">
        <h2 className="mx-auto max-w-3xl text-3xl font-semibold text-white sm:text-4xl">
          {closing.title}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-white/85">{closing.text}</p>
        <Button href={closing.href} variant="white" className="mt-7">
          {closing.cta}
        </Button>
      </div>
    </section>
  );
}
