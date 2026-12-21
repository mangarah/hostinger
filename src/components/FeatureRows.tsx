import { ArrowRight } from "lucide-react";
import { featureRows } from "@/data/content";
import { Button } from "./ui/Button";
import { MockPanel } from "./MockPanel";

export function FeatureRows() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-14 lg:py-20">
      <div className="space-y-14">
        {featureRows.map((row, index) => (
          <div key={row.title} className="grid items-center gap-8 lg:grid-cols-2">
            <MockPanel
              gradient={
                index % 2 === 0
                  ? "from-violet-500 to-indigo-700"
                  : "from-purple-400 to-fuchsia-700"
              }
              className={index % 2 === 0 ? "lg:order-2" : ""}
            />
            <div>
              <h2 className="text-2xl font-medium sm:text-3xl">{row.title}</h2>
              <p className="mt-3 text-muted">{row.text}</p>
              <Button href={row.href} variant="ghost" className="mt-6">
                {row.cta}
                <ArrowRight aria-hidden className="size-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
