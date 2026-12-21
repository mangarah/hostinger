"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { tools } from "@/data/content";
import { Button } from "./ui/Button";
import { Tabs } from "./ui/Tabs";
import { MockPanel } from "./MockPanel";

const gradients: Record<string, string> = {
  bangun: "from-violet-500 to-indigo-700",
  kembangkan: "from-fuchsia-500 to-purple-700",
  kelola: "from-indigo-400 to-violet-700",
};

export function ToolShowcase() {
  const [activeId, setActiveId] = useState(tools.items[0].id);
  const active = tools.items.find((item) => item.id === activeId) ?? tools.items[0];

  return (
    <section id="tool" className="mx-auto max-w-[1200px] px-5 py-14 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl font-medium sm:text-4xl">{tools.heading}</h2>
          <p className="mt-3 max-w-xl text-muted">{tools.text}</p>
        </div>
        <Tabs
          label="Tahap proyek"
          items={tools.items.map(({ id, label }) => ({ id, label }))}
          value={active.id}
          onChange={setActiveId}
        />
      </div>

      <div className="mt-8 grid items-center gap-8 lg:grid-cols-2">
        <MockPanel gradient={gradients[active.id]} />
        <div>
          <h3 className="text-2xl font-semibold">{active.title}</h3>
          <p className="mt-3 text-muted">{active.text}</p>
          <Button href="#harga" className="mt-6">
            {active.cta}
            <ArrowRight aria-hidden className="size-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
