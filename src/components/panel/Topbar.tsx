"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Bell,
  Check,
  ChevronDown,
  Copy,
  Gift,
  LogOut,
  Menu,
  Settings,
  User,
} from "lucide-react";
import { fetchMe, logout, type Me } from "@/lib/panel-api";

type Popover = "referral" | "sale" | "notifikasi" | "akun" | null;

const notifications = [
  { title: "VPS srv1926845 berjalan normal", time: "Baru saja" },
  { title: "Tagihan berikutnya: 24 Agustus 2027", time: "2 jam lalu" },
  { title: "Snapshot mingguan berhasil dibuat", time: "1 hari lalu" },
];

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const [popover, setPopover] = useState<Popover>(null);
  const [copied, setCopied] = useState(false);
  const [unread, setUnread] = useState(2);
  const [me, setMe] = useState<Me | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let alive = true;
    fetchMe().then((data) => {
      if (alive && data) setMe(data);
    });
    return () => {
      alive = false;
    };
  }, []);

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

  const displayName = me?.name || (me?.admin ? "Demo Admin" : "Akun Saya");
  const displayEmail = me?.email || "demo@namahost.test";
  const initial = displayName.trim().charAt(0).toUpperCase() || "N";

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 grid h-16 grid-cols-[1fr_auto] items-center gap-3 border-b border-white/[0.06] bg-gradient-to-r from-[#120D2B] via-[#171030] to-[#120D2B] px-3 text-[#F8F9FA] sm:px-5 lg:grid-cols-[1fr_auto_1fr]"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute left-[38%] top-1 hidden select-none text-4xl font-black text-white/[0.06] lg:block"
      >
        %
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute right-[29%] top-2 hidden select-none text-3xl font-black text-white/[0.06] lg:block"
      >
        %
      </span>

      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open menu"
          className="inline-flex size-10 items-center justify-center rounded-xl text-white/85 transition hover:bg-white/10 lg:hidden"
        >
          <Menu aria-hidden className="size-5" />
        </button>
        <a href="/vps" aria-label="NamaHost panel" className="inline-flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/namahost-mark.svg" alt="NamaHost" width={30} height={30} className="size-[30px]" />
        </a>

        <div className="relative hidden md:block">
          <button
            type="button"
            aria-expanded={popover === "referral"}
            onClick={() => toggle("referral")}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 text-xs font-medium transition hover:bg-white/10"
          >
            <Gift aria-hidden className="size-4 text-[#C2B4FF]" />
            Refer &amp; earn up to $516
          </button>
          {popover === "referral" && (
            <div className="absolute left-0 top-full z-50 mt-2 w-72 rounded-2xl border border-black/5 bg-white p-4 text-sm text-[#18181A] shadow-2xl">
              <p className="font-semibold">Program referral</p>
              <p className="mt-1 text-xs leading-relaxed text-[#6B6B7B]">
                Bagikan tautan demo ini. Hadiah bersifat fiktif.
              </p>
              <button
                type="button"
                onClick={copyReferral}
                className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#673DE6] px-3 text-xs font-semibold text-white hover:bg-[#5B34CF]"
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
          className="inline-flex h-9 items-center gap-2 rounded-full border border-white/10 bg-[#241C44] px-4 text-xs font-medium transition hover:bg-[#2C2352]"
        >
          <span className="rounded-full bg-[#F4645F] px-2 py-0.5 text-[10px] font-bold text-[#18181A]">
            SALE!
          </span>
          <span className="text-white/80">Promo terbaik dalam:</span>
          <span className="tabular-nums">17h : 17m</span>
          <span className="inline-flex size-5 items-center justify-center rounded-full bg-white text-[#110C29]">
            <ArrowRight aria-hidden className="size-3" />
          </span>
        </button>
        {popover === "sale" && (
          <div className="absolute left-1/2 top-full z-50 mt-2 w-72 -translate-x-1/2 rounded-2xl border border-black/5 bg-white p-4 text-sm text-[#18181A] shadow-2xl">
            <p className="font-semibold">Promo demo</p>
            <p className="mt-1 text-xs leading-relaxed text-[#6B6B7B]">
              Diskon 60% untuk paket VPS. Tidak ada penagihan nyata di klon ini.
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
            className="relative inline-flex size-10 items-center justify-center rounded-full text-white/85 transition hover:bg-white/10"
          >
            <Bell aria-hidden className="size-5" />
            <span className="sr-only">Notifications</span>
            {unread > 0 && (
              <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-[#F4645F] text-[9px] font-bold text-white ring-2 ring-[#140F2C]">
                {unread}
              </span>
            )}
          </button>
          {popover === "notifikasi" && (
            <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-2xl border border-black/5 bg-white p-2 text-sm text-[#18181A] shadow-2xl">
              <div className="flex items-center justify-between px-2 py-1.5">
                <p className="text-xs font-semibold text-[#6B6B7B]">Notifikasi</p>
                <button
                  type="button"
                  onClick={() => setUnread(0)}
                  className="rounded-lg px-2 py-1 text-xs font-medium text-[#673DE6] hover:bg-[#F5F3FF]"
                >
                  Tandai semua dibaca
                </button>
              </div>
              {notifications.map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setUnread(0)}
                  className="flex w-full items-start gap-2.5 rounded-xl px-2 py-2.5 text-left hover:bg-[#F5F5F6]"
                >
                  <span
                    aria-hidden
                    className={`mt-1.5 size-1.5 shrink-0 rounded-full ${
                      unread > 0 ? "bg-[#673DE6]" : "bg-transparent"
                    }`}
                  />
                  <span className="min-w-0">
                    <span className="block text-xs font-medium leading-snug">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-[#8A8A99]">
                      {item.time}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            aria-label="Account"
            aria-expanded={popover === "akun"}
            onClick={() => toggle("akun")}
            className="inline-flex h-10 items-center gap-2 rounded-full pl-1 pr-1 text-white/90 transition hover:bg-white/10 sm:pr-2"
          >
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#673DE6] text-xs font-bold text-white">
              {initial}
            </span>
            <ChevronDown aria-hidden className="hidden size-3.5 text-white/60 sm:block" />
          </button>
          {popover === "akun" && (
            <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-black/5 bg-white p-2 text-sm text-[#18181A] shadow-2xl">
              <div className="flex items-center gap-2.5 px-2 py-2">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#F2EFFE] text-sm font-semibold text-[#673DE6]">
                  {initial}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">
                    {displayName}
                  </span>
                  <span className="block truncate text-xs text-[#6B6B7B]">
                    {displayEmail}
                  </span>
                </span>
              </div>
              <div className="my-1 h-px bg-[#EDEDF0]" />
              <a
                href="/vps?view=Home"
                className="flex min-h-10 items-center gap-2 rounded-xl px-2 text-sm hover:bg-[#F5F5F6]"
              >
                <Settings aria-hidden className="size-4 text-[#6B6B7B]" />
                Account settings
              </a>
              <a
                href="/"
                className="flex min-h-10 items-center gap-2 rounded-xl px-2 text-sm hover:bg-[#F5F5F6]"
              >
                <User aria-hidden className="size-4 text-[#6B6B7B]" />
                Lihat beranda
              </a>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  window.location.href = "/login";
                }}
                className="flex min-h-10 w-full items-center gap-2 rounded-xl px-2 text-sm text-[#B42318] hover:bg-[#FEF3F2]"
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
