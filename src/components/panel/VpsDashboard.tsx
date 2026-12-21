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
          <div className="h-8 w-20 animate-pulse rounded-lg bg-[#E7E7EC]" />
          <div className="mt-2 h-4 w-64 max-w-full animate-pulse rounded bg-[#EDEDF1]" />
        </div>
        <div className="h-10 w-32 animate-pulse rounded-xl bg-[#E7E7EC]" />
      </div>
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className="h-[108px] animate-pulse rounded-2xl bg-white ring-1 ring-black/[0.04]"
          />
        ))}
      </div>
      <div className="rounded-3xl bg-white p-4 ring-1 ring-black/[0.05]">
        <div className="h-10 w-full max-w-sm animate-pulse rounded-xl bg-[#EDEDF1]" />
        <div className="mt-4 space-y-3">
          {[0, 1].map((index) => (
            <div
              key={index}
              className="h-16 animate-pulse rounded-2xl bg-[#F5F5F7]"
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
    <div className="min-h-screen bg-[#F5F5F6] text-[#18181A]">
      <Topbar onMenu={() => setSidebarOpen(true)} />

      <div className="flex">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-[272px] shrink-0 pl-2 lg:block">
          <div className="no-scrollbar h-full overflow-y-auto rounded-tl-3xl bg-[#ECEBF1]">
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
            <div className="no-scrollbar absolute inset-y-0 left-0 w-[280px] overflow-y-auto bg-[#ECEBF1] shadow-2xl">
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
            <p className="mt-10 text-center text-[11px] text-[#5A5A66]">
              Training clone. Not an official Hostinger panel. No real billing
              or servers.
            </p>
          </div>
        </main>
      </div>

      <button
        type="button"
        aria-label="Open quick search: Ask or search anything"
        onClick={() => setSearchOpen(true)}
        className="fixed bottom-5 left-1/2 z-30 flex h-12 w-[min(490px,calc(100vw-2rem))] -translate-x-1/2 items-center gap-3 rounded-full border border-black/[0.06] bg-white px-4 text-left text-sm text-[#6B6B7B] shadow-[0_8px_30px_rgba(17,12,41,0.18)] transition hover:shadow-[0_10px_34px_rgba(17,12,41,0.24)]"
      >
        <MessageCircle aria-hidden className="size-5 shrink-0 text-[#673DE6]" />
        <span className="truncate">Ask or search anything</span>
        <span aria-hidden className="ml-auto flex items-center gap-2 text-[#8A8A99]">
          <Mic className="size-4" />
          <span className="inline-flex size-7 items-center justify-center rounded-full bg-[#F2EFFE] text-[#673DE6]">
            <ArrowUp className="size-4" />
          </span>
          <Maximize2 className="hidden size-4 sm:block" />
        </span>
      </button>

      <button
        type="button"
        aria-label="Help"
        onClick={() => setFeedbackOpen(true)}
        className="fixed bottom-[5.5rem] right-4 z-30 inline-flex size-10 items-center justify-center rounded-full bg-[#110C29] text-white shadow-lg transition hover:bg-[#241C44] sm:bottom-5 sm:right-5"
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
        onSent={() => showToast("Thanks, feedback sent (demo).")}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#110C29] px-4 py-2.5 text-sm text-white shadow-xl"
        >
          <CheckCircle2 aria-hidden className="size-4 text-[#4ADE80]" />
          {toast}
        </div>
      )}
    </div>
  );
}
