"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  CheckCircle2,
  LifeBuoy,
  Maximize2,
  MessageCircle,
  Mic,
} from "lucide-react";
import { AgentPanel } from "./AgentPanel";
import { FeedbackDialog } from "./FeedbackDialog";
import { PanelPage } from "./PanelPage";
import { QuickSearch } from "./QuickSearch";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { VpsList } from "./VpsList";
import { OrdersList } from "./OrdersList";
import { mainNav, navGroups, initialVps, type Vps, type VpsStatus } from "./data";
import { apiCreateOrder, apiSetStatus, fetchVpsList } from "@/lib/panel-api";
import { GlobeCanvas } from "./GlobeCanvas";

const knownViews = new Set([
  ...mainNav.map((item) => item.label),
  ...navGroups.flatMap((group) => group.items.map((item) => item.label)),
]);

function Globe() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[380px] overflow-hidden opacity-90"
      style={{
        maskImage: "linear-gradient(to bottom, transparent, black 30%)",
        WebkitMaskImage: "linear-gradient(to bottom, transparent, black 30%)",
      }}
    >
      <GlobeCanvas tone="light" />
      <span className="absolute left-1/2 top-[150px] -translate-x-1/2 rounded-full bg-[#673DE6] px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_8px_20px_-6px_rgba(103,61,230,0.7)]">
        Malaysia
      </span>
    </div>
  );
}

function LoadingPanel() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Memuat VPS…</span>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <div className="h-8 w-20 animate-pulse rounded-lg bg-white/[0.08]" />
          <div className="mt-2 h-4 w-64 max-w-full animate-pulse rounded bg-white/[0.05]" />
        </div>
        <div className="h-10 w-32 animate-pulse rounded-xl bg-white/[0.08]" />
      </div>
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className="h-[108px] animate-pulse rounded-2xl bg-[#171421] ring-1 ring-white/10"
          />
        ))}
      </div>
      <div className="rounded-3xl bg-[#171421] p-4 ring-1 ring-white/10">
        <div className="h-10 w-full max-w-sm animate-pulse rounded-xl bg-white/[0.05]" />
        <div className="mt-4 space-y-3">
          {[0, 1].map((index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-2xl bg-[#221E30]"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function VpsDashboard() {
  const [vps, setVps] = useState<Vps[]>(initialVps);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("VPS");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("view");
    if (requested && knownViews.has(requested)) setView(requested);
  }, []);

  useEffect(() => {
    let alive = true;
    fetchVpsList()
      .then((list) => {
        if (!alive) return;
        if (list) setVps(list);
        else showToast("Gagal memuat data VPS.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    return () => timers.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    if (!sidebarOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSidebarOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  function showToast(text: string) {
    setToast(text);
    const timer = window.setTimeout(() => setToast(null), 3000);
    timers.current.push(timer);
  }

  async function setStatus(id: string, status: VpsStatus) {
    const previous = vps.find((server) => server.id === id)?.status;
    setVps((list) =>
      list.map((server) => (server.id === id ? { ...server, status } : server)),
    );
    const updated = await apiSetStatus(id, status);
    if (!updated) {
      if (previous) {
        setVps((list) =>
          list.map((server) =>
            server.id === id ? { ...server, status: previous } : server,
          ),
        );
      }
      showToast("Gagal mengubah status VPS.");
    }
  }

  function restart(id: string) {
    setStatus(id, "restarting");
    const timer = window.setTimeout(() => setStatus(id, "running"), 1200);
    timers.current.push(timer);
  }

  async function create(input: { name: string; planId: string; region: string }) {
    const order = await apiCreateOrder(input);
    if (!order) {
      showToast("Gagal membuat order. Coba lagi.");
      return;
    }
    window.location.href = `/bayar/${order.id}`;
  }

  function selectView(label: string) {
    setView(label);
    setSidebarOpen(false);
  }

  return (
    <div className="min-h-screen bg-[#0B0914] text-[#F8F9FA]">
      <Topbar onMenu={() => setSidebarOpen(true)} />

      <div className="flex">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-[272px] shrink-0 pl-2 lg:block">
          <div className="no-scrollbar h-full overflow-y-auto rounded-tl-3xl border-r border-white/5 bg-[#100D1B]">
            <Sidebar
              active={view}
              onSelect={selectView}
              onAgent={() => setAgentOpen(true)}
              onFeedback={() => setFeedbackOpen(true)}
            />
          </div>
        </aside>

        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 cursor-default bg-[#110C29]/45 backdrop-blur-[2px]"
            />
            <div className="no-scrollbar absolute inset-y-0 left-0 w-[280px] overflow-y-auto border-r border-white/10 bg-[#100D1B] shadow-2xl">
              <Sidebar
                active={view}
                onSelect={selectView}
                onAgent={() => setAgentOpen(true)}
                onFeedback={() => setFeedbackOpen(true)}
              />
            </div>
          </div>
        )}

        <main className="relative min-w-0 flex-1 overflow-hidden">
          {view === "VPS" && <Globe />}
          <div className="relative z-10 mx-auto w-full max-w-[1110px] px-4 pb-32 pt-7 sm:px-6 lg:px-8">
            {view === "VPS" ? (
              <>
                <OrdersList
                  onPaid={() => {
                    fetchVpsList().then((list) => {
                      if (list) setVps(list);
                    });
                  }}
                />
                {loading ? (
                  <LoadingPanel />
                ) : (
                  <VpsList
                    vps={vps}
                    onStatus={setStatus}
                    onRestart={restart}
                    onCreate={create}
                  />
                )}
              </>
            ) : (
              <PanelPage
                key={view}
                label={view}
                onSelect={setView}
                vpsCount={vps.length}
              />
            )}
            <p className="mt-10 text-center text-[11px] text-white/40">
              © 2026 Hostinger. Semua hak dilindungi.
            </p>
          </div>
        </main>
      </div>

      <button
        type="button"
        aria-label="Buka pencarian cepat: tanya atau cari apa saja"
        onClick={() => setSearchOpen(true)}
        className="fixed bottom-5 left-1/2 z-30 flex h-12 w-[min(490px,calc(100vw-2rem))] -translate-x-1/2 items-center gap-3 rounded-full border border-white/10 bg-[#171421] px-4 text-left text-sm text-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.45)] transition hover:border-[#8B5CF6]/40 hover:shadow-[0_10px_34px_rgba(0,0,0,0.55)]"
      >
        <MessageCircle aria-hidden className="size-5 shrink-0 text-[#C2B4FF]" />
        <span className="truncate">Tanya atau cari apa saja</span>
        <span aria-hidden className="ml-auto flex items-center gap-2 text-white/45">
          <Mic className="size-4" />
          <span className="inline-flex size-7 items-center justify-center rounded-full bg-[#673DE6]/20 text-[#C2B4FF]">
            <ArrowUp className="size-4" />
          </span>
          <Maximize2 className="hidden size-4 sm:block" />
        </span>
      </button>

      <button
        type="button"
        aria-label="Bantuan"
        onClick={() => setFeedbackOpen(true)}
        className="fixed bottom-[5.5rem] right-4 z-30 inline-flex size-10 items-center justify-center rounded-full border border-white/10 bg-[#171421] text-[#C2B4FF] shadow-lg transition hover:border-[#8B5CF6]/50 hover:text-white sm:bottom-5 sm:right-5"
      >
        <LifeBuoy aria-hidden className="size-4" />
      </button>

      <QuickSearch
        vps={vps}
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectView={selectView}
      />
      <AgentPanel open={agentOpen} onClose={() => setAgentOpen(false)} />
      <FeedbackDialog
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        onSent={() => showToast("Terima kasih, masukan Anda terkirim.")}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-[#171421] px-4 py-2.5 text-sm text-white shadow-xl"
        >
          <CheckCircle2 aria-hidden className="size-4 text-[#4ADE80]" />
          {toast}
        </div>
      )}
    </div>
  );
}
