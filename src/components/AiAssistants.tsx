import { ChartColumn, Mail, MessageSquare, PenLine, Search } from "lucide-react";
import { assistants } from "@/data/content";
import { Card } from "./ui/Card";

const icons = {
  pen: PenLine,
  search: Search,
  mail: Mail,
  chart: ChartColumn,
  chat: MessageSquare,
};

export function AiAssistants() {
  return (
    <section id="asisten" className="mx-auto max-w-[1200px] px-5 py-14 lg:py-20">
      <h2 className="text-3xl font-medium sm:text-4xl">{assistants.heading}</h2>
      <p className="mt-3 max-w-xl text-muted">{assistants.text}</p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {assistants.items.map((item) => {
          const Icon = icons[item.icon];
          return (
            <li key={item.id}>
              <Card className="flex h-full flex-col gap-3 p-4">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-white/5 text-accent">
                  <Icon aria-hidden className="size-5" />
                </span>
                <span className="text-sm font-medium">{item.label}</span>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
