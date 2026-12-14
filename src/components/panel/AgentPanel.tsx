"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Send, Sparkles, X } from "lucide-react";

type Message = { from: "agent" | "user"; text: string };

const greeting: Message = {
  from: "agent",
  text: "Hi! I am a demo agent. Ask anything about VPS, domains, or email. Replies here are samples only.",
};

export function AgentPanel({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<Message[]>([greeting]);
  const [value, setValue] = useState("");
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    return () => timers.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

  if (!open) return null;

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = value.trim();
    if (!text) return;
    setMessages((current) => [...current, { from: "user", text }]);
    setValue("");
    const timer = window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        {
          from: "agent",
          text: "This is a demo, so the reply is just a sample. Open the VPS page to see the server list.",
        },
      ]);
    }, 600);
    timers.current.push(timer);
  }

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close Ask Agent"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#110C29]/40"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Ask Agent"
        className="absolute inset-y-0 right-0 flex w-full max-w-[380px] flex-col bg-white shadow-2xl"
      >
        <header className="flex h-14 items-center gap-2 border-b border-[#EDEDF0] px-4">
          <span className="inline-flex size-7 items-center justify-center rounded-full bg-[#673DE6] text-white">
            <Sparkles aria-hidden className="size-4" />
          </span>
          <h2 className="text-sm font-semibold">Ask Agent</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="ml-auto inline-flex size-8 items-center justify-center rounded-lg hover:bg-[#F5F5F6]"
          >
            <X aria-hidden className="size-4" />
          </button>
        </header>

        <ul className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((message, index) => (
            <li
              key={index}
              className={`w-fit max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${
                message.from === "user"
                  ? "ml-auto bg-[#673DE6] text-white"
                  : "bg-[#F5F5F6] text-[#18181A]"
              }`}
            >
              <span className="sr-only">
                {message.from === "user" ? "Anda: " : "Agen: "}
              </span>
              {message.text}
            </li>
          ))}
        </ul>

        <form onSubmit={send} className="flex items-center gap-2 border-t border-[#EDEDF0] p-3">
          <label htmlFor="agent-input" className="sr-only">
            Message for agent
          </label>
          <input
            id="agent-input"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Ask anything…"
            className="h-10 w-full rounded-xl border border-[#DEDEE3] px-3 text-sm outline-none focus:border-[#673DE6]"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#673DE6] text-white hover:bg-[#5B34CF]"
          >
            <Send aria-hidden className="size-4" />
          </button>
        </form>
      </aside>
    </div>
  );
}
