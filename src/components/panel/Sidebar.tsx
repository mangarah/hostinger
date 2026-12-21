"use client";

import { useState } from "react";
import { ChevronDown, MessageSquare, Sparkles } from "lucide-react";
import { mainNav, navGroups, type NavItem } from "./data";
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
          ? "bg-white font-semibold text-[#18181A] shadow-[0_1px_2px_rgba(16,24,40,0.06),0_0_0_1px_rgba(16,24,40,0.04)]"
          : "text-[#4A4A5A] hover:bg-white/70 hover:text-[#18181A]"
      }`}
    >
      {active && (
        <span
          aria-hidden
          className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#673DE6]"
        />
      )}
      <Icon
        aria-hidden
        className={`size-4 shrink-0 ${
          active ? "text-[#673DE6]" : "text-[#6B6B7B] group-hover:text-[#4A4A5A]"
        }`}
      />
      <span className="truncate">{item.label}</span>
      {item.badge && (
        <span className="ml-auto rounded-full bg-[#F2EFFE] px-2 py-0.5 text-[10px] font-semibold text-[#5B34CF]">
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
        className="mb-4 flex min-h-11 items-center gap-2.5 rounded-2xl bg-white px-3 text-sm font-semibold text-[#18181A] shadow-[0_1px_2px_rgba(16,24,40,0.06),0_0_0_1px_rgba(16,24,40,0.05)] transition hover:shadow-[0_4px_12px_rgba(103,61,230,0.14)]"
      >
        <span className="inline-flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#673DE6] text-white">
          <Sparkles aria-hidden className="size-3.5" />
        </span>
        Ask Agent
      </button>

      <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8A8A99]">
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
              className="flex min-h-9 w-full items-center justify-between rounded-lg px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7A7A8A] transition hover:bg-white/60 hover:text-[#4A4A5A]"
            >
              {group.label}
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
          className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-[13px] text-[#4A4A5A] transition hover:bg-white/70 hover:text-[#18181A]"
        >
          <MessageSquare aria-hidden className="size-4 text-[#6B6B7B]" />
          Give feedback
        </button>
      </div>
    </div>
  );
}
