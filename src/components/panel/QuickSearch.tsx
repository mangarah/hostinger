"use client";

import { useEffect, useRef, useState } from "react";
import { Search, Server, Sparkles } from "lucide-react";
import type { Vps } from "./data";
import { viewCopy } from "./data";

export function QuickSearch({
  vps,
  open,
  onClose,
  onSelectView,
}: {
  vps: Vps[];
  open: boolean;
  onClose: () => void;
  onSelectView: (label: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    inputRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const needle = query.trim().toLowerCase();
  const menu = ["VPS", ...Object.keys(viewCopy)].filter((label) =>
    label.toLowerCase().includes(needle),
  );
  const servers = vps.filter(
    (server) =>
      server.name.toLowerCase().includes(needle) ||
      server.ip.includes(needle) ||
      server.region.toLowerCase().includes(needle),
  );

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close search"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#110C29]/40"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick search"
        className="absolute left-1/2 top-20 w-[min(640px,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl bg-white p-3 shadow-2xl"
      >
        <div className="flex items-center gap-2 rounded-xl border border-[#DEDEE3] px-3">
          <Search aria-hidden className="size-4 text-[#6B6B7B]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setAnswer(null);
            }}
            placeholder="Ask or search anything"
            aria-label="Search menus or servers"
            className="h-11 w-full bg-transparent text-sm text-[#18181A] outline-none"
          />
          <kbd className="rounded border border-[#DEDEE3] px-1.5 py-0.5 text-[10px] text-[#6B6B7B]">
            Esc
          </kbd>
        </div>

        <ul className="mt-2 max-h-80 overflow-y-auto">
          {menu.length > 0 && (
            <li className="px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-[#8A8A99]">
              Menu
            </li>
          )}
          {menu.map((label) => (
            <li key={label}>
              <button
                type="button"
                onClick={() => {
                  onSelectView(label);
                  onClose();
                }}
                className="flex min-h-10 w-full items-center rounded-lg px-2 text-left text-sm hover:bg-[#F5F5F6]"
              >
                {label}
              </button>
            </li>
          ))}

          {servers.length > 0 && (
            <li className="px-2 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wide text-[#8A8A99]">
              Server
            </li>
          )}
          {servers.map((server) => (
            <li key={server.id}>
              <button
                type="button"
                onClick={() => {
                  onSelectView("VPS");
                  document
                    .getElementById(`vps-${server.id}`)
                    ?.scrollIntoView({ behavior: "smooth", block: "center" });
                  onClose();
                }}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left hover:bg-[#F5F5F6]"
              >
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#F2EFFE] text-[#673DE6]">
                  <Server aria-hidden className="size-4" />
                </span>
                <span className="text-sm font-medium">{server.name}</span>
                <span className="ml-auto text-xs text-[#6B6B7B]">
                  {server.region}
                </span>
              </button>
            </li>
          ))}

          {menu.length === 0 && servers.length === 0 && (
            <li className="px-3 py-4 text-sm text-[#6B6B7B]">
              No matches.
            </li>
          )}

          {needle.length > 0 && (
            <li className="mt-2">
              <button
                type="button"
                onClick={() =>
                  setAnswer(
                    `Jawaban demo untuk “${query}”: buka menu VPS untuk melihat server, status, dan usage. Pengaturan tersimpan di backend demo.`,
                  )
                }
                className="flex min-h-11 w-full items-center gap-2 rounded-lg bg-[#F2EFFE] px-2 text-left text-sm text-[#4C2DB3]"
              >
                <Sparkles aria-hidden className="size-4" />
                Ask AI: “{query}”
              </button>
              {answer && (
                <p className="mx-2 mb-1 mt-2 rounded-lg bg-[#F5F5F6] p-3 text-xs text-[#3F3F4E]">
                  {answer}
                </p>
              )}
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
