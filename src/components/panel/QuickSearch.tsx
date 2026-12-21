"use client";

import { useEffect, useRef, useState } from "react";
import { Search, Server, Sparkles } from "lucide-react";
import type { Vps } from "./data";
import { viewCopy, viewLabel } from "./data";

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
    `${label} ${viewLabel(label)}`.toLowerCase().includes(needle),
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
        aria-label="Pencarian cepat"
        className="absolute left-1/2 top-20 w-[min(640px,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl border border-white/10 bg-[#171421] p-3 text-white shadow-2xl"
      >
        <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3">
          <Search aria-hidden className="size-4 text-white/50" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setAnswer(null);
            }}
            placeholder="Tanya atau cari apa saja"
            aria-label="Cari menu atau server"
            className="h-11 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35"
          />
          <kbd className="rounded border border-white/15 px-1.5 py-0.5 text-[10px] text-white/50">
            Esc
          </kbd>
        </div>

        <ul className="mt-2 max-h-80 overflow-y-auto">
          {menu.length > 0 && (
            <li className="px-2 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-white/40">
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
                className="flex min-h-10 w-full items-center rounded-lg px-2 text-left text-sm hover:bg-white/[0.06]"
              >
                {viewLabel(label)}
              </button>
            </li>
          ))}

          {servers.length > 0 && (
            <li className="px-2 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wide text-white/40">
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
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 text-left hover:bg-white/[0.06]"
              >
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#673DE6]/20 text-[#C2B4FF]">
                  <Server aria-hidden className="size-4" />
                </span>
                <span className="text-sm font-medium">{server.name}</span>
                <span className="ml-auto text-xs text-white/50">
                  {server.region}
                </span>
              </button>
            </li>
          ))}

          {menu.length === 0 && servers.length === 0 && (
            <li className="px-3 py-4 text-sm text-white/50">
              Tidak ada hasil.
            </li>
          )}

          {needle.length > 0 && (
            <li className="mt-2">
              <button
                type="button"
                onClick={() =>
                  setAnswer(
                    `Jawaban untuk “${query}”: buka menu VPS untuk melihat server, status, dan penggunaan. Pengaturan tersimpan di panel Anda.`,
                  )
                }
                className="flex min-h-11 w-full items-center gap-2 rounded-lg bg-[#673DE6]/20 px-2 text-left text-sm text-[#C2B4FF]"
              >
                <Sparkles aria-hidden className="size-4" />
                Tanya AI: “{query}”
              </button>
              {answer && (
                <p className="mx-2 mb-1 mt-2 rounded-lg bg-white/[0.06] p-3 text-xs text-white/80">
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
