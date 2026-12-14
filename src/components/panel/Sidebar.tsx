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
      className={`flex min-h-9 w-full items-center gap-2.5 rounded-[10px] px-3 text-left text-sm ${
        active
          ? "bg-white font-medium text-[#18181A] shadow-sm"
          : "text-[#3F3F4E] hover:bg-white/60"
      }`}
    >
      <Icon aria-hidden className="size-4 shrink-0" />
      <span className="truncate">{item.label}</span>
      {item.badge && (
        <span className="ml-auto rounded-full bg-[#F2EFFE] px-2 py-0.5 text-[10px] font-semibold text-[#673DE6]">
          {item.badge}
        </span>
      )}
    </button>
  );
}

export function Sidebar({ active, onSelect, onAgent, onFeedback }: Props) {
  const [closed, setClosed] = useState<string[]>([]);

  return (
    <div className="flex h-full flex-col px-3 py-3">
      <button
        type="button"
        onClick={onAgent}
        className="mb-3 flex min-h-10 items-center gap-2 rounded-full bg-white px-3 text-sm font-medium shadow-sm"
      >
        <span className="inline-flex size-6 items-center justify-center rounded-full bg-[#673DE6] text-white">
          <Sparkles aria-hidden className="size-3.5" />
        </span>
        Ask Agent
      </button>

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
          <div key={group.label} className="mt-2">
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
              className="flex min-h-8 w-full items-center justify-between rounded-lg px-3 text-xs font-medium text-[#5A5A66] hover:bg-white/60"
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
              <div className="space-y-0.5">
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

      <button
        type="button"
        onClick={onFeedback}
        className="mt-auto flex min-h-9 items-center gap-2.5 rounded-[10px] px-3 text-sm text-[#3F3F4E] hover:bg-white/60"
      >
        <MessageSquare aria-hidden className="size-4" />
        Give feedback
      </button>
    </div>
  );
}
