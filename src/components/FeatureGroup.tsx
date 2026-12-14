import { Bot, Check, Globe, Link, Mail } from "lucide-react";
import type { FeatureGroupData } from "@/data/content";

const icons = {
  "Agen AI": Bot,
  "Situs web": Globe,
  "Domain gratis": Link,
  Email: Mail,
};

export function FeatureGroup({
  group,
  tone = "dark",
}: {
  group: FeatureGroupData;
  tone?: "dark" | "light";
}) {
  const Icon = icons[group.title as keyof typeof icons] ?? Check;
  const featured = tone === "dark";

  return (
    <div
      className={`border-t pt-4 first:border-t-0 first:pt-0 ${
        featured ? "border-white/10" : "border-[#EDEDF0]"
      }`}
    >
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Icon
          aria-hidden
          className={`size-4 ${featured ? "text-accent" : "text-[#673DE6]"}`}
        />
        {group.title}
      </p>
      <ul className="mt-2 space-y-1.5">
        {group.items.map((item) => (
          <li
            key={item}
            className={`flex gap-2 text-sm ${
              featured ? "text-white/70" : "text-[#3F3F4E]"
            }`}
          >
            <Check
              aria-hidden
              className={`mt-0.5 size-4 shrink-0 ${
                featured ? "text-accent" : "text-[#16A34A]"
              }`}
            />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
