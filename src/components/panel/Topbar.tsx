"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Bell,
  Check,
  Copy,
  Gift,
  LogOut,
  Menu,
  Settings,
  User,
} from "lucide-react";
import { logout } from "@/lib/panel-api";

type Popover = "referral" | "sale" | "notifikasi" | "akun" | null;

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const [popover, setPopover] = useState<Popover>(null);
  const [copied, setCopied] = useState(false);
  const [unread, setUnread] = useState(1);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) {
        setPopover(null);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setPopover(null);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function toggle(name: Exclude<Popover, null>) {
    setPopover((current) => (current === name ? null : name));
  }

  async function copyReferral() {
    try {
      await navigator.clipboard.writeText("https://namahost.example/ref/demo");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 grid h-16 grid-cols-[1fr_auto] items-center gap-3 bg-[#110C29] px-4 text-[#F8F9FA] sm:px-5 lg:grid-cols-[1fr_auto_1fr]"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute left-[38%] top-1 hidden select-none text-4xl font-black text-white/10 lg:block"
      >
        %
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute right-[29%] top-2 hidden select-none text-3xl font-black text-white/10 lg:block"
      >
        %
      </span>
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open menu"
          className="inline-flex size-9 items-center justify-center rounded-lg text-white/85 hover:bg-white/10 lg:hidden"
        >
          <Menu aria-hidden className="size-5" />
        </button>
        <a href="/vps" aria-label="NamaHost panel" className="inline-flex items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/namahost-mark.svg" alt="NamaHost" width={30} height={30} className="size-[30px]" />
        </a>

        <div className="relative hidden md:block">
          <button
            type="button"
            aria-expanded={popover === "referral"}
            onClick={() => toggle("referral")}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 text-xs font-medium hover:bg-white/10"
          >
            <Gift aria-hidden className="size-4 text-[#C2B4FF]" />
            Refer &amp; earn up to $516
          </button>
          {popover === "referral" && (
            <div className="absolute left-0 top-full z-50 mt-2 w-72 rounded-xl border border-black/5 bg-white p-3 text-sm text-[#18181A] shadow-xl">
              <p className="font-semibold">Program referral</p>
              <p className="mt-1 text-xs text-[#6B6B7B]">
                Share this demo link. Rewards are fictional.
              </p>
              <button
                type="button"
                onClick={copyReferral}
                className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#673DE6] px-3 text-xs font-semibold text-white"
              >
                {copied ? (
                  <Check aria-hidden className="size-3.5" />
                ) : (
                  <Copy aria-hidden className="size-3.5" />
                )}
                {copied ? "Disalin" : "Salin link"}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="relative hidden lg:block">
        <button
          type="button"
          aria-expanded={popover === "sale"}
          onClick={() => toggle("sale")}
          className="inline-flex h-8 items-center gap-2 rounded-full border border-white/15 bg-[#241C44] px-4 text-xs font-medium"
        >
          <span className="font-bold">SALE!</span>
          <span>Grab the best deals in:</span>
          <span className="tabular-nums">17h : 17m</span>
          <span className="inline-flex size-5 items-center justify-center rounded-full bg-white text-[#110C29]">
            <ArrowRight aria-hidden className="size-3" />
          </span>
        </button>
        {popover === "sale" && (
          <div className="absolute left-1/2 top-full z-50 mt-2 w-72 -translate-x-1/2 rounded-xl border border-black/5 bg-white p-3 text-sm text-[#18181A] shadow-xl">
            <p className="font-semibold">Promo demo</p>
            <p className="mt-1 text-xs text-[#6B6B7B]">
              60% off VPS plans. No real billing in this clone.
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-1">
        <div className="relative">
          <button
            type="button"
            aria-expanded={popover === "notifikasi"}
            onClick={() => toggle("notifikasi")}
            className="relative inline-flex size-9 items-center justify-center rounded-full text-white/85 hover:bg-white/10"
          >
            <Bell aria-hidden className="size-5" />
            <span className="sr-only">Notifications</span>
            {unread > 0 && (
              <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-[#F4645F] text-[9px] font-bold text-white">
                {unread}
              </span>
            )}
          </button>
          {popover === "notifikasi" && (
            <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-black/5 bg-white p-2 text-sm text-[#18181A] shadow-xl">
              <div className="flex items-center justify-between px-2 py-1.5">
                <p className="text-xs font-semibold text-[#6B6B7B]">
                  Notifications
                </p>
                <button
                  type="button"
                  onClick={() => setUnread(0)}
                  className="text-xs font-medium text-[#673DE6] hover:text-[#5B34CF]"
                >
                  Mark all as read
                </button>
              </div>
              <button
                type="button"
                onClick={() => setUnread(0)}
                className="block w-full rounded-lg px-2 py-2 text-left text-xs hover:bg-[#F5F5F6]"
              >
                VPS srv1926845 berjalan normal.
              </button>
              <button
                type="button"
                onClick={() => setUnread(0)}
                className="block w-full rounded-lg px-2 py-2 text-left text-xs hover:bg-[#F5F5F6]"
              >
                Tagihan berikutnya: 24 Agustus 2027.
              </button>
              <button
                type="button"
                onClick={() => setUnread(0)}
                className="block w-full rounded-lg px-2 py-2 text-left text-xs hover:bg-[#F5F5F6]"
              >
                Snapshot mingguan berhasil dibuat.
              </button>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            aria-label="Account"
            aria-expanded={popover === "akun"}
            onClick={() => toggle("akun")}
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/30 text-white/90 hover:bg-white/10"
          >
            <User aria-hidden className="size-4" />
          </button>
          {popover === "akun" && (
            <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-black/5 bg-white p-2 text-sm text-[#18181A] shadow-xl">
              <p className="px-2 py-1.5 text-sm font-semibold">Demo account</p>
              <p className="px-2 pb-2 text-xs text-[#6B6B7B]">
                demo@namahost.test · KVM 2
              </p>
              <a
                href="/vps?view=Home"
                className="flex h-9 items-center gap-2 rounded-lg px-2 text-sm hover:bg-[#F5F5F6]"
              >
                <Settings aria-hidden className="size-4" />
                Account settings
              </a>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  window.location.href = "/login";
                }}
                className="flex h-9 w-full items-center gap-2 rounded-lg px-2 text-sm hover:bg-[#F5F5F6]"
              >
                <LogOut aria-hidden className="size-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
