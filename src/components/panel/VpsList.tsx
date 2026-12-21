"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Activity,
  ArrowUpDown,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Cpu,
  EllipsisVertical,
  HardDrive,
  MapPin,
  MemoryStick,
  Monitor,
  Play,
  Plus,
  RotateCw,
  Search,
  Server,
  Square,
  Wallet,
  X,
} from "lucide-react";
import {
  plans,
  regions,
  rupiah,
  type Vps,
  type VpsStatus,
} from "./data";

const statusStyles: Record<
  VpsStatus,
  { label: string; pill: string; dot: string }
> = {
  running: {
    label: "Aktif",
    pill: "bg-[#22C55E]/15 text-[#86EFAC]",
    dot: "bg-[#12B76A]",
  },
  stopped: {
    label: "Berhenti",
    pill: "bg-white/10 text-white/65",
    dot: "bg-[#98A2B3]",
  },
  restarting: {
    label: "Memulai ulang…",
    pill: "bg-[#F59E0B]/15 text-[#FCD34D]",
    dot: "bg-[#F79009]",
  },
};

function Status({ status }: { status: VpsStatus }) {
  const style = statusStyles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${style.pill}`}
    >
      <span
        aria-hidden
        className={`size-1.5 rounded-full ${style.dot} ${
          status === "restarting" ? "animate-pulse" : ""
        }`}
      />
      {style.label}
    </span>
  );
}

type Props = {
  vps: Vps[];
  onStatus: (id: string, status: VpsStatus) => void;
  onRestart: (id: string) => void;
  onCreate: (input: { name: string; planId: string; region: string }) => void;
};

type SortKey = "name" | "ip" | "status" | "expires";
type StatusFilter = "all" | "running" | "stopped";

const statTones = {
  purple: "bg-[#673DE6]/20 text-[#C2B4FF]",
  green: "bg-[#22C55E]/15 text-[#86EFAC]",
  slate: "bg-white/10 text-white/65",
  blue: "bg-[#3B82F6]/15 text-[#93C5FD]",
} as const;

export function VpsList({ vps, onStatus, onRestart, onCreate }: Props) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [name, setName] = useState("");
  const [planId, setPlanId] = useState(plans[1].id);
  const [region, setRegion] = useState(regions[0]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; asc: boolean } | null>(null);
  const [step, setStep] = useState(0);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const nameRef = useRef<HTMLInputElement>(null);
  const agentRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dialogOpen) return;
    if (step === 2) nameRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setDialogOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [dialogOpen, step]);

  useEffect(() => {
    if (!agentOpen && !menuOpen) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (agentOpen && !agentRef.current?.contains(target)) setAgentOpen(false);
      if (menuOpen && !menuRef.current?.contains(target)) setMenuOpen(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAgentOpen(false);
        setMenuOpen(null);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [agentOpen, menuOpen]);

  const selectedPlan = plans.find((plan) => plan.id === planId) ?? plans[1];

  function closeDialog() {
    setDialogOpen(false);
    setStep(0);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    const value = name.trim();
    if (!value) return;
    onCreate({ name: value, planId, region });
    setName("");
    setPlanId(plans[1].id);
    setRegion(regions[0]);
    setStep(0);
    setDialogOpen(false);
  }

  function toggleSort(key: SortKey) {
    setSort((current) =>
      current?.key === key ? { key, asc: !current.asc } : { key, asc: true },
    );
  }

  async function copyIp(server: Vps) {
    try {
      await navigator.clipboard.writeText(server.ip);
      setCopied(server.id);
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      setCopied(null);
    }
  }

  const planPrice = (planLabel: string) =>
    plans.find((plan) => plan.label === planLabel)?.price ?? 0;

  const stats = useMemo(() => {
    const running = vps.filter((server) => server.status === "running").length;
    const stopped = vps.filter((server) => server.status === "stopped").length;
    const monthly = vps.reduce((total, server) => {
      if (server.price) {
        return (
          total +
          (server.billingCycle === "yearly" ? server.price / 12 : server.price)
        );
      }
      return total + planPrice(server.plan);
    }, 0);
    return { running, stopped, monthly };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vps]);

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = vps.filter((server) => {
      if (statusFilter !== "all" && server.status !== statusFilter) return false;
      if (!needle) return true;
      return (
        server.name.toLowerCase().includes(needle) ||
        server.ip.toLowerCase().includes(needle) ||
        server.plan.toLowerCase().includes(needle) ||
        server.region.toLowerCase().includes(needle)
      );
    });
    if (!sort) return filtered;
    return [...filtered].sort((a, b) => {
      const left = String(a[sort.key]);
      const right = String(b[sort.key]);
      return sort.asc
        ? left.localeCompare(right)
        : right.localeCompare(left);
    });
  }, [vps, query, statusFilter, sort]);

  const columns: { key: SortKey; label: string }[] = [
    { key: "name", label: "Detail" },
    { key: "ip", label: "Alamat IP" },
    { key: "status", label: "Status" },
    { key: "expires", label: "Tanggal kedaluwarsa" },
  ];

  const statCards = [
    {
      label: "Total VPS",
      value: String(vps.length),
      hint: "server terdaftar",
      icon: Server,
      tone: statTones.purple,
    },
    {
      label: "Berjalan",
      value: String(stats.running),
      hint: "aktif saat ini",
      icon: Activity,
      tone: statTones.green,
    },
    {
      label: "Berhenti",
      value: String(stats.stopped),
      hint: "tidak aktif",
      icon: Square,
      tone: statTones.slate,
    },
    {
      label: "Estimasi biaya",
      value: rupiah(Math.round(stats.monthly)),
      hint: "per bulan (estimasi)",
      icon: Wallet,
      tone: statTones.blue,
    },
  ];

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight tracking-tight">
            VPS
          </h1>
          <p className="mt-1 text-sm text-white/55">
            Kelola server virtual, pantau status, dan pesan paket baru.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative" ref={agentRef}>
            <button
              type="button"
              aria-expanded={agentOpen}
              onClick={() => setAgentOpen((open) => !open)}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#171421] px-3.5 text-sm font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.3)] transition hover:bg-white/[0.03]"
            >
              <span aria-hidden className="flex -space-x-1.5">
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#1D1B2E] text-[9px] font-bold text-white ring-2 ring-white">
                  C
                </span>
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#673DE6] text-[9px] font-bold text-white ring-2 ring-white">
                  V
                </span>
              </span>
              <span className="hidden sm:inline">Hubungkan agen coding</span>
              <span className="sm:hidden">Agen coding</span>
              <ChevronDown aria-hidden className="size-4 text-white/55" />
            </button>
            {agentOpen && (
              <div className="absolute right-0 top-full z-30 mt-2 w-60 rounded-2xl border border-white/10 bg-[#171421] p-1.5 shadow-xl">
                <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-white/45">
                  Pilih alat
                </p>
                {["Cursor", "VS Code", "CLI / SSH"].map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setAgentOpen(false)}
                    className="flex min-h-10 w-full items-center justify-between rounded-xl px-3 text-left text-sm hover:bg-white/[0.07]"
                  >
                    {label}
                    <ChevronRight aria-hidden className="size-3.5 text-white/35" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setStep(0);
              setDialogOpen(true);
            }}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#673DE6] px-4 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(103,61,230,0.7)] transition hover:bg-[#5B34CF]"
          >
            <Plus aria-hidden className="size-4" />
            Pesan VPS
          </button>
        </div>
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl bg-[#171421] p-4 shadow-[0_1px_2px_rgba(0,0,0,0.25)] ring-1 ring-white/10"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-white/55">{card.label}</p>
              <span
                className={`inline-flex size-9 items-center justify-center rounded-xl ${card.tone}`}
              >
                <card.icon aria-hidden className="size-4" />
              </span>
            </div>
            <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
              {card.value}
            </p>
            <p className="mt-0.5 text-xs text-white/45">{card.hint}</p>
          </div>
        ))}
      </div>

      <section className="rounded-3xl bg-[#171421] shadow-[0_1px_2px_rgba(0,0,0,0.25)] ring-1 ring-white/10">
        <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold">Daftar server</h2>
            <span className="rounded-full bg-white/[0.07] px-2 py-0.5 text-[11px] font-medium text-white/55">
              {rows.length} dari {vps.length}
            </span>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                aria-hidden
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-white/45"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Cari VPS"
                placeholder="Cari nama, IP, atau paket…"
                className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.03] pl-9 pr-3 text-sm outline-none transition placeholder:text-white/40 focus:border-[#8B5CF6] focus:bg-white/[0.04] sm:w-60"
              />
            </div>
            <div
              role="group"
              aria-label="Filter status"
              className="inline-flex rounded-xl bg-white/[0.07] p-1"
            >
              {(
                [
                  ["all", "Semua"],
                  ["running", "Aktif"],
                  ["stopped", "Berhenti"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={statusFilter === value}
                  onClick={() => setStatusFilter(value)}
                  className={`inline-flex h-8 items-center rounded-lg px-3 text-xs font-medium transition ${
                    statusFilter === value
                      ? "bg-[#171421] text-white shadow-sm"
                      : "text-white/55 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="hidden grid-cols-[minmax(220px,1.7fr)_1.05fr_0.9fr_1fr_auto] items-center gap-4 px-4 py-3 text-xs font-medium text-white/55 lg:grid">
          {columns.map((column) => (
            <button
              key={column.key}
              type="button"
              onClick={() => toggleSort(column.key)}
              aria-label={`Urutkan berdasarkan ${column.label}`}
              className="flex w-fit items-center gap-1 rounded-md text-left transition hover:text-white"
            >
              {column.label}
              <ArrowUpDown
                aria-hidden
                className={`size-3 ${
                  sort?.key === column.key ? "text-[#C2B4FF]" : ""
                }`}
              />
            </button>
          ))}
          <span className="sr-only">Aksi</span>
        </div>

        <ul id="vps-list">
          {rows.map((server) => {
            const isOpen = expanded === server.id;
            return (
              <li
                key={server.id}
                id={`vps-${server.id}`}
                className="border-t border-white/10"
              >
                <div className="grid gap-3 px-4 py-4 transition hover:bg-white/[0.03] lg:grid-cols-[minmax(220px,1.7fr)_1.05fr_0.9fr_1fr_auto] lg:items-center lg:gap-4">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-label={`Detail ${server.name}`}
                      onClick={() => setExpanded(isOpen ? null : server.id)}
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-white/55 transition hover:bg-white/[0.07] hover:text-white"
                    >
                      <ChevronRight
                        aria-hidden
                        className={`size-4 transition-transform duration-150 ${
                          isOpen ? "rotate-90" : ""
                        }`}
                      />
                    </button>
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#673DE6]/30 to-[#8B5CF6]/15 text-[#C2B4FF]">
                      <Monitor aria-hidden className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {server.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/55">
                        <span className="rounded-md bg-white/[0.07] px-1.5 py-0.5 font-medium text-white/80">
                          {server.plan}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin aria-hidden className="size-3" />
                          {server.region}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-sm">
                    <span className="text-[11px] font-medium uppercase tracking-wide text-white/45 lg:hidden">
                      IP
                    </span>
                    <span className="font-mono text-[13px] tabular-nums">
                      {server.ip}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyIp(server)}
                      aria-label={`Salin IP ${server.name}`}
                      className="inline-flex size-8 items-center justify-center rounded-lg text-white/55 transition hover:bg-white/[0.07] hover:text-white"
                    >
                      {copied === server.id ? (
                        <Check aria-hidden className="size-4 text-[#16A34A]" />
                      ) : (
                        <Copy aria-hidden className="size-3.5" />
                      )}
                    </button>
                    <span className="sr-only" aria-live="polite">
                      {copied === server.id ? "IP disalin" : ""}
                    </span>
                  </div>

                  <div>
                    <Status status={server.status} />
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <CalendarDays
                      aria-hidden
                      className="size-4 text-white/45"
                    />
                    <span className="tabular-nums text-white/80">
                      {server.expires}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 lg:justify-end">
                    <a
                      href={`/vps/${server.id}/overview`}
                      className="inline-flex h-9 items-center rounded-xl bg-[#673DE6]/20 px-3.5 text-sm font-semibold text-[#C2B4FF] transition hover:bg-[#673DE6]/30"
                    >
                      Kelola
                    </a>
                    <div className="relative" ref={menuOpen === server.id ? menuRef : undefined}>
                      <button
                        type="button"
                        aria-label={`Opsi ${server.name}`}
                        aria-expanded={menuOpen === server.id}
                        onClick={() =>
                          setMenuOpen(menuOpen === server.id ? null : server.id)
                        }
                        className="inline-flex size-9 items-center justify-center rounded-xl text-white/80 transition hover:bg-white/[0.07]"
                      >
                        <EllipsisVertical aria-hidden className="size-4" />
                      </button>
                      {menuOpen === server.id && (
                        <div className="absolute right-0 top-full z-30 mt-1 w-44 rounded-2xl border border-white/10 bg-[#171421] p-1.5 shadow-xl">
                          <button
                            type="button"
                            onClick={() => {
                              onRestart(server.id);
                              setMenuOpen(null);
                            }}
                            className="flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-sm hover:bg-white/[0.07]"
                          >
                            <RotateCw aria-hidden className="size-3.5 text-white/55" />
                            Mulai ulang
                          </button>
                          {server.status === "stopped" ? (
                            <button
                              type="button"
                              onClick={() => {
                                onStatus(server.id, "running");
                                setMenuOpen(null);
                              }}
                              className="flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-sm hover:bg-white/[0.07]"
                            >
                              <Play aria-hidden className="size-3.5 text-[#4ADE80]" />
                              Mulai
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                onStatus(server.id, "stopped");
                                setMenuOpen(null);
                              }}
                              className="flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-sm hover:bg-white/[0.07]"
                            >
                              <Square aria-hidden className="size-3.5 text-[#FBBF24]" />
                              Hentikan
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setExpanded(server.id);
                              setMenuOpen(null);
                            }}
                            className="flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-sm hover:bg-white/[0.07]"
                          >
                            <ChevronRight aria-hidden className="size-3.5 text-white/55" />
                            Lihat detail
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-white/10 bg-white/[0.03] px-4 py-4 text-sm">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="flex items-start gap-2.5">
                        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#171421] text-[#C2B4FF] ring-1 ring-white/10">
                          <MapPin aria-hidden className="size-4" />
                        </span>
                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-wide text-white/45">
                            Lokasi
                          </p>
                          <p className="mt-0.5 font-medium">{server.region}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#171421] text-[#C2B4FF] ring-1 ring-white/10">
                          <Cpu aria-hidden className="size-4" />
                        </span>
                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-wide text-white/45">
                            Spesifikasi
                          </p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] font-medium">
                            <span>{server.cpu}</span>
                            <span className="text-white/25">·</span>
                            <span className="inline-flex items-center gap-1">
                              <MemoryStick aria-hidden className="size-3 text-white/45" />
                              {server.ram}
                            </span>
                            <span className="text-white/25">·</span>
                            <span className="inline-flex items-center gap-1">
                              <HardDrive aria-hidden className="size-3 text-white/45" />
                              {server.disk}
                            </span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#171421] text-[#C2B4FF] ring-1 ring-white/10">
                          <CalendarDays aria-hidden className="size-4" />
                        </span>
                        <div>
                          <p className="text-[11px] font-medium uppercase tracking-wide text-white/45">
                            Tanggal kedaluwarsa
                          </p>
                          <p className="mt-0.5 font-medium tabular-nums">
                            {server.expires}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-1 lg:justify-end">
                        {server.status === "running" ? (
                          <button
                            type="button"
                            aria-label={`Hentikan ${server.name}`}
                            onClick={() => onStatus(server.id, "stopped")}
                            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#171421] px-3 text-sm font-medium text-[#FBBF24] shadow-[0_1px_2px_rgba(0,0,0,0.25)] ring-1 ring-[#F59E0B]/30 transition hover:bg-[#3A2A0B]"
                          >
                            <Square aria-hidden className="size-3.5" />
                            Hentikan
                          </button>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Mulai ${server.name}`}
                            disabled={server.status === "restarting"}
                            onClick={() => onStatus(server.id, "running")}
                            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#171421] px-3 text-sm font-medium text-[#4ADE80] shadow-[0_1px_2px_rgba(0,0,0,0.25)] ring-1 ring-[#22C55E]/30 transition hover:bg-[#123822] disabled:opacity-50"
                          >
                            <Play aria-hidden className="size-3.5" />
                            Mulai
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`Mulai ulang ${server.name}`}
                          disabled={server.status === "restarting"}
                          onClick={() => onRestart(server.id)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#171421] px-3 text-sm font-medium shadow-[0_1px_2px_rgba(0,0,0,0.25)] ring-1 ring-white/15 transition hover:bg-white/[0.07] disabled:opacity-50"
                        >
                          <RotateCw aria-hidden className="size-3.5" />
                          Mulai ulang
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        {vps.length === 0 && (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-[#673DE6]/20 text-[#C2B4FF]">
              <Server aria-hidden className="size-6" />
            </span>
            <p className="mt-4 font-semibold">Belum ada VPS.</p>
            <p className="mt-1 max-w-sm text-sm text-white/55">
              Pesan paket pertama Anda untuk mulai mengelola server di panel ini.
            </p>
            <button
              type="button"
              onClick={() => {
                setStep(0);
                setDialogOpen(true);
              }}
              className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#673DE6] px-4 text-sm font-semibold text-white transition hover:bg-[#5B34CF]"
            >
              <Plus aria-hidden className="size-4" />
              Pesan VPS pertama
            </button>
          </div>
        )}

        {vps.length > 0 && rows.length === 0 && (
          <div className="border-t border-white/10 px-6 py-10 text-center">
            <p className="text-sm font-medium">
              Tidak ada VPS yang cocok dengan filter.
            </p>
            <p className="mt-1 text-xs text-white/55">
              Coba kata kunci lain atau reset filter status.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setStatusFilter("all");
              }}
              className="mt-3 inline-flex h-9 items-center rounded-xl bg-white/[0.07] px-3.5 text-sm font-medium transition hover:bg-white/[0.1]"
            >
              Atur ulang filter
            </button>
          </div>
        )}
      </section>

      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
          <button
            type="button"
            aria-label="Tutup dialog"
            onClick={closeDialog}
            className="absolute inset-0 cursor-default bg-[#110C29]/50 backdrop-blur-[2px]"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="buat-vps-judul"
            className="relative my-auto w-full max-w-lg rounded-3xl border border-white/10 bg-[#171421] p-6 text-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#673DE6]/20 text-[#C2B4FF]">
                  <Server aria-hidden className="size-5" />
                </span>
                <div>
                  <h2
                    id="buat-vps-judul"
                    className="text-lg font-semibold tracking-tight"
                  >
                    Buat VPS
                  </h2>
                  <p className="mt-0.5 text-sm text-white/55">
                    Pilih paket, lokasi, dan nama server. Bayar lewat QRIS.
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={closeDialog}
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-white/55 transition hover:bg-white/[0.07] hover:text-white"
              >
                <X aria-hidden className="size-4" />
              </button>
            </div>

            <ol className="mt-5 flex items-center gap-2 text-xs font-medium">
              {["Paket", "Lokasi", "Nama"].map((title, index) => {
                const done = step > index;
                const current = step === index;
                return (
                  <li key={title} className="flex flex-1 items-center gap-2">
                    <span
                      aria-current={current ? "step" : undefined}
                      className={`flex min-h-8 flex-1 items-center justify-center gap-1.5 rounded-full px-2 transition ${
                        current
                          ? "bg-[#673DE6] text-white"
                          : done
                            ? "bg-[#673DE6]/20 text-[#C2B4FF]"
                            : "bg-white/[0.07] text-white/55"
                      }`}
                    >
                      {done ? (
                        <Check aria-hidden className="size-3.5" />
                      ) : (
                        <span className="font-semibold">{index + 1}.</span>
                      )}
                      {title}
                    </span>
                  </li>
                );
              })}
            </ol>

            <form onSubmit={submit} className="mt-5 space-y-4">
              {step === 0 && (
                <div className="space-y-2">
                  {plans.map((plan) => {
                    const active = planId === plan.id;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setPlanId(plan.id)}
                        className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition ${
                          active
                            ? "border-[#8B5CF6] bg-[#673DE6]/15 ring-2 ring-[#8B5CF6]/15"
                            : "border-white/15 hover:bg-white/[0.03]"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            aria-hidden
                            className={`inline-flex size-5 items-center justify-center rounded-full border ${
                              active
                                ? "border-[#8B5CF6] bg-[#673DE6] text-white"
                                : "border-white/30"
                            }`}
                          >
                            {active && <Check className="size-3" />}
                          </span>
                          <span>
                            <span className="block font-semibold">
                              {plan.label}
                            </span>
                            <span className="mt-0.5 block text-xs text-white/55">
                              {plan.cpu} · {plan.ram} · {plan.disk}
                            </span>
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-sm font-semibold tabular-nums">
                            {rupiah(plan.price)}
                          </span>
                          <span className="text-[11px] text-white/45">
                            /bulan
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {step === 1 && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {regions.map((item) => {
                    const active = region === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setRegion(item)}
                        className={`flex min-h-14 items-center gap-2 rounded-2xl border px-3.5 py-3 text-left text-sm transition ${
                          active
                            ? "border-[#8B5CF6] bg-[#673DE6]/15 font-semibold text-[#C2B4FF] ring-2 ring-[#8B5CF6]/15"
                            : "border-white/15 hover:bg-white/[0.03]"
                        }`}
                      >
                        <MapPin
                          aria-hidden
                          className={`size-4 shrink-0 ${
                            active ? "text-[#C2B4FF]" : "text-white/45"
                          }`}
                        />
                        {item}
                      </button>
                    );
                  })}
                </div>
              )}

              {step === 2 && (
                <>
                  <div>
                    <label
                      htmlFor="server-name"
                      className="block text-sm font-medium"
                    >
                      Nama server
                    </label>
                    <input
                      id="server-name"
                      ref={nameRef}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      required
                      pattern="[a-zA-Z0-9-]{3,40}"
                      title="Huruf, angka, strip (3–40 karakter)"
                      placeholder="srv-jakarta-02"
                      className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-[#171421] px-3 text-sm font-normal outline-none transition focus:border-[#8B5CF6] focus:ring-4 focus:ring-[#8B5CF6]/10"
                    />
                    <span className="mt-1.5 block text-xs text-white/55">
                      Huruf, angka, atau strip (3–40 karakter).
                    </span>
                  </div>
                  <dl className="space-y-2 rounded-2xl bg-white/[0.03] p-4 text-sm ring-1 ring-white/10">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-white/55">Paket</dt>
                      <dd className="font-medium">
                        {selectedPlan.label} · {selectedPlan.cpu} ·{" "}
                        {selectedPlan.ram} · {selectedPlan.disk}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-white/55">Lokasi</dt>
                      <dd className="font-medium">{region}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-2">
                      <dt className="text-white/55">Total / bulan</dt>
                      <dd className="font-semibold tabular-nums">
                        {rupiah(selectedPlan.price)}
                      </dd>
                    </div>
                  </dl>
                </>
              )}

              <div className="flex justify-end gap-2 pt-1">
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="inline-flex h-10 items-center rounded-xl px-4 text-sm font-medium ring-1 ring-white/15 transition hover:bg-white/[0.07]"
                  >
                    Kembali
                  </button>
                )}
                <button
                  type="submit"
                  className="inline-flex h-10 items-center rounded-xl bg-[#673DE6] px-4 text-sm font-semibold text-white transition hover:bg-[#5B34CF]"
                >
                  {step < 2 ? "Lanjut" : "Lanjut bayar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
