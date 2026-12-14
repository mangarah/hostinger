"use client";

import { useState, type ReactNode } from "react";
import { Plus } from "lucide-react";

export type AccordionItem = { id: string; title: string; content: ReactNode };

export function Accordion({
  items,
  tone = "dark",
}: {
  items: AccordionItem[];
  tone?: "dark" | "light";
}) {
  const [open, setOpen] = useState<string | null>(null);
  const divider = tone === "light" ? "border-black/10" : "border-line";

  return (
    <div>
      {items.map((item) => {
        const expanded = open === item.id;
        return (
          <div key={item.id} className={`border-b last:border-b-0 ${divider}`}>
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={`${item.id}-panel`}
              onClick={() => setOpen(expanded ? null : item.id)}
              className="flex min-h-11 w-full items-center justify-between gap-4 py-4 text-left font-medium"
            >
              <span>{item.title}</span>
              <Plus
                aria-hidden
                className={`size-5 shrink-0 transition-transform duration-150 ${
                  expanded ? "rotate-45" : ""
                }`}
              />
            </button>
            <div id={`${item.id}-panel`} hidden={!expanded} className="pb-4">
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
