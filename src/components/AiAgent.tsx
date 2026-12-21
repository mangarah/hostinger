import { Bot } from "lucide-react";
import { aiAgent } from "@/data/content";
import { Card } from "./ui/Card";

export function AiAgent() {
  return (
    <section id="agen-ai" className="mx-auto max-w-[1200px] px-5 py-14 lg:py-20">
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-medium sm:text-4xl">{aiAgent.heading}</h2>
          <p className="mt-3 max-w-xl text-muted">{aiAgent.text}</p>
        </div>

        <Card className="p-4 sm:p-6">
          <p className="flex items-center gap-2 border-b border-line pb-3 text-sm font-semibold">
            <Bot aria-hidden className="size-4 text-accent" />
            Agen Hostinger
            <span
              aria-hidden
              className="ml-auto size-2 rounded-full bg-[#4ADE80]"
            />
            <span className="sr-only">Status: aktif</span>
          </p>
          <ul className="mt-4 space-y-3">
            {aiAgent.chat.map((message, index) => (
              <li
                key={index}
                className={`w-fit max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                  message.from === "user"
                    ? "ml-auto bg-brand text-white"
                    : "bg-white/5 text-fg"
                }`}
              >
                <span className="sr-only">
                  {message.from === "user" ? "Anda: " : "Agen: "}
                </span>
                {message.text}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}
