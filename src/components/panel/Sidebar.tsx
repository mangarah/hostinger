"use client";

import { useState } from "react";
import { ChevronDown, MessageSquare, Sparkles } from "lucide-react";
import { mainNav, navGroups, viewLabel, type NavItem } from "./data";
import { panelIcons } from "./icons";

type Props = {
  active: string;
  onSelect: (label: string) => void;
  onAgent: () => void;
  onFeedback: () => void;
};

function Item({
  item,
  active,
  onSelect,
}: {
  item: NavItem;
  active: boolean;
  onSelect: (label: string) => void;
}) {
  const Icon = panelIcons[item.icon] ?? panelIcons.server;

  return (
    <button
      type="button"
      aria-current={active ? "page" : undefined}
      onClick={() => onSelect(item.label)}
      className={`group relative flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[13px] transition ${
        active
          ? "bg-[#673DE6]/20 font-semibold text-white ring-1 ring-[#8B5CF6]/40"
          : "text-white/65 hover:bg-white/[0.06] hover:text-white"
      }`}
    >
      {active && (
        <span
          aria-hidden
          className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#A78BFA]"
        />
      )}
      <Icon
        aria-hidden
        className={`size-4 shrink-0 ${
          active ? "text-[#C2B4FF]" : "text-white/40 group-hover:text-white/80"
        }`}
      />
      <span className="truncate">{viewLabel(item.label)}</span>
      {item.badge && (
        <span className="ml-auto rounded-full bg-[#673DE6]/25 px-2 py-0.5 text-[10px] font-semibold text-[#C2B4FF]">
          {item.badge}
        </span>
      )}
    </button>
  );
}

export function Sidebar({ active, onSelect, onAgent, onFeedback }: Props) {
  const [closed, setClosed] = useState<string[]>([]);

  return (
    <div className="flex h-full flex-col px-3 py-4">
      <button
        type="button"
        onClick={onAgent}
        className="mb-4 flex min-h-11 items-center gap-2.5 rounded-2xl border border-white/10 bg-[#171421] px-3 text-sm font-semibold text-white transition hover:border-[#8B5CF6]/50 hover:bg-[#1E1A2E]"
      >
        <span className="inline-flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#673DE6] text-white">
          <Sparkles aria-hidden className="size-3.5" />
        </span>
        Tanya AI
      </button>

      <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/40">
        Menu
      </p>
      <nav aria-label="Menu panel" className="space-y-0.5">
        {mainNav.map((item) => (
          <Item
            key={item.label}
            item={item}
            active={active === item.label}
            onSelect={onSelect}
          />
        ))}
      </nav>

      {navGroups.map((group) => {
        const isOpen = !closed.includes(group.label);
        return (
          <div key={group.label} className="mt-3">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() =>
                setClosed((current) =>
                  current.includes(group.label)
                    ? current.filter((label) => label !== group.label)
                    : [...current, group.label],
                )
              }
              className="flex min-h-9 w-full items-center justify-between rounded-lg px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/45 transition hover:bg-white/[0.06] hover:text-white/80"
            >
              {viewLabel(group.label)}
              <ChevronDown
                aria-hidden
                className={`size-3.5 transition-transform duration-150 ${
                  isOpen ? "" : "-rotate-90"
                }`}
              />
            </button>
            {isOpen && (
              <div className="mt-0.5 space-y-0.5">
                {group.items.map((item) => (
                  <Item
                    key={item.label}
                    item={item}
                    active={active === item.label}
                    onSelect={onSelect}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}

      <div className="mt-auto pt-4">
        <button
          type="button"
          onClick={onFeedback}
          className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-[13px] text-white/60 transition hover:bg-white/[0.06] hover:text-white"
        >
          <MessageSquare aria-hidden className="size-4 text-white/45" />
          Kirim masukan
        </button>
      </div>
    </div>
  );
}
