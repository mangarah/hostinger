"use client";

import { useState } from "react";
import { comparison, promoBanner } from "@/data/content";
import { Chip } from "./ui/Chip";
import { Comparison } from "./Comparison";

export function PromoBanner() {
  const [category, setCategory] = useState(comparison[0].id);
  const active =
    comparison.find((item) => item.id === category) ?? comparison[0];

  return (
    <>
      <section id="bandingkan" className="mx-auto max-w-[1200px] px-5 py-14 lg:py-20">
        <h2 className="text-3xl font-medium sm:text-4xl">
          {promoBanner.heading}
        </h2>
        <p className="mt-3 max-w-2xl text-muted">{promoBanner.text}</p>
        <div
          role="group"
          aria-label="Kategori harga"
          className="mt-6 flex flex-wrap gap-2"
        >
          {comparison.map((item) => (
            <Chip
              key={item.id}
              active={item.id === category}
              onClick={() => setCategory(item.id)}
            >
              {item.label}
            </Chip>
          ))}
        </div>
      </section>

      <Comparison category={active} />
    </>
  );
}
