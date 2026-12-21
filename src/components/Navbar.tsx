"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Sparkles, X } from "lucide-react";
import { brand, navGroups } from "@/data/content";
import { Accordion } from "./ui/Accordion";
import { Button } from "./ui/Button";
import { MegaMenu } from "./MegaMenu";

export function Navbar() {
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) setOpenGroup(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpenGroup(null);
      setMobileOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const activeGroup = navGroups.find((group) => group.id === openGroup);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-line bg-black/90 backdrop-blur"
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-5">
        <a
          href="#atas"
          className="inline-flex min-h-11 items-center gap-2.5 text-lg font-semibold tracking-tight"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/hostinger-logo.svg"
            alt=""
            width={30}
            height={30}
            className="size-[30px]"
          />
          {brand.name}
        </a>

        <nav aria-label="Utama" className="hidden items-center gap-1 lg:flex">
          {navGroups.map((group) => (
            <button
              key={group.id}
              type="button"
              aria-expanded={openGroup === group.id}
              aria-controls={`menu-${group.id}`}
              onClick={() =>
                setOpenGroup(openGroup === group.id ? null : group.id)
              }
              className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-medium hover:bg-white/5"
            >
              {group.label}
              <ChevronDown
                aria-hidden
                className={`size-4 transition-transform duration-150 ${
                  openGroup === group.id ? "rotate-180" : ""
                }`}
              />
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="#agen-ai"
            className="hidden min-h-11 items-center gap-1.5 rounded-full border border-line px-3 text-sm font-medium hover:bg-white/5 sm:inline-flex"
          >
            <Sparkles aria-hidden className="size-4 text-accent" />
            Tanya AI
          </a>
          <span
            className="hidden min-h-11 items-center rounded-full border border-line px-3 text-sm sm:inline-flex"
            title="Pemilih bahasa (tidak fungsional)"
          >
            ID
          </span>
          <Button href="/login" variant="white" className="hidden sm:inline-flex">
            Masuk
          </Button>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="menu-mobile"
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="inline-flex size-11 items-center justify-center rounded-full border border-line lg:hidden"
          >
            {mobileOpen ? (
              <X aria-hidden className="size-5" />
            ) : (
              <Menu aria-hidden className="size-5" />
            )}
          </button>
        </div>
      </div>

      {activeGroup && <MegaMenu group={activeGroup} />}

      {mobileOpen && (
        <div
          id="menu-mobile"
          className="max-h-[70vh] overflow-y-auto border-t border-line bg-surface px-5 py-4 lg:hidden"
        >
          <Accordion
            items={navGroups.map((group) => ({
              id: `m-${group.id}`,
              title: group.label,
              content: (
                <ul className="space-y-1">
                  {group.items.map((item) => (
                    <li key={item.title}>
                      <a
                        href="#"
                        className="flex min-h-11 items-center text-sm text-muted hover:text-fg"
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              ),
            }))}
          />
          <Button href="/login" variant="white" className="mt-4 w-full">
            Masuk
          </Button>
        </div>
      )}
    </header>
  );
}
