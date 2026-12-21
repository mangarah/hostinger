"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Archive,
  BookOpen,
  Boxes,
  Check,
  ChevronDown,
  ChevronRight,
  Code,
  Copy,
  Cpu,
  EllipsisVertical,
  ExternalLink,
  Globe,
  House,
  LayoutGrid,
  Link,
  Loader2,
  Mail,
  MapPin,
  Monitor,
  Package,
  RotateCw,
  Route,
  Server,
  Settings,
  Shield,
  ShoppingCart,
  Sparkles,
  X,
} from "lucide-react";
import { Topbar } from "./Topbar";
import { initialVps, rupiah, type Vps, type VpsStatus } from "./data";
import {
  apiRebootHost,
  fetchHostLive,
  fetchVps,
  type HostLive,
} from "@/lib/panel-api";
import { ConsoleTerminal } from "./ConsoleTerminal";
import { GlobeCanvas } from "./GlobeCanvas";
import {
  ApiSection,
  BackupsSection,
  DnsSection,
  OsSection,
  SecuritySection,
  SettingsSection,
  TutorialsSection,
} from "./OverviewSections";

const railItems = [
  { label: "Home", icon: House, href: "/vps?view=Home" },
  { label: "Websites", icon: Globe, href: "/vps?view=Websites" },
  { label: "Domains", icon: Link, href: "/vps?view=Domains" },
  { label: "Emails", icon: Mail, href: "/vps?view=Emails" },
  { label: "Expert help", icon: Shield, href: "/vps?view=Expert help" },
  { label: "More services", icon: Package, href: "/vps?view=More services" },
  { label: "AI Builder", icon: Sparkles, href: "/vps?view=AI Builder" },
  { label: "Ecommerce", icon: ShoppingCart, href: "/vps?view=Ecommerce" },
  { label: "Managed apps", icon: LayoutGrid, href: "/vps?view=Managed apps" },
  { label: "GPU & LLM", icon: Cpu, href: "/vps?view=GPU & LLM" },
  { label: "API", icon: Code, href: "/vps?view=API" },
  { label: "AI Router", icon: Route, href: "/vps?view=AI Router" },
];

const subnav = [
  { key: "Overview", label: "Ikhtisar", icon: LayoutGrid },
  { key: "Docker Manager", label: "Manajer Docker", icon: Boxes },
  { key: "Settings", label: "Pengaturan", icon: Settings },
  { key: "OS & Panel", label: "OS & Panel", icon: Monitor },
  { key: "Backups & Monitoring", label: "Backup & Monitoring", icon: Archive },
  { key: "Security", label: "Keamanan", icon: Shield },
  { key: "API", label: "API", icon: Code },
  { key: "DNS Manager", label: "Manajer DNS", icon: Globe },
  { key: "Tutorials", label: "Tutorial", icon: BookOpen },
];

const metrics = [
  { label: "Penggunaan CPU", value: "7", unit: "%", sub: "24 jam terakhir", pct: 7 },
  { label: "Penggunaan memori", value: "38", unit: "%", sub: "24 jam terakhir", pct: 38 },
  { label: "Penggunaan disk", value: "19", unit: "/ 100 GB", sub: "Pemakaian saat ini", pct: 19 },
  { label: "Bandwidth", value: "10", unit: "GB / 8 TB", sub: "Bulan ini", pct: 4 },
];

const apps = [
  { name: "apsistore", detail: "3 kontainer", action: "Kelola" },
  { name: "backend", detail: "1 kontainer", action: "Terminal aplikasi" },
];

function StatusBadge({ status }: { status: VpsStatus }) {
  const styles: Record<VpsStatus, string> = {
    running: "bg-[#0F2A1B] text-[#4ADE80]",
    stopped: "bg-white/10 text-white/70",
    restarting: "bg-[#3A2A0B] text-[#FBBF24]",
  };
  const labels: Record<VpsStatus, string> = {
    running: "Berjalan",
    stopped: "Berhenti",
    restarting: "Memulai ulang…",
  };

  return (
    <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}h ${hours}j`;
  if (hours > 0) return `${hours}j ${minutes}m`;
  return `${minutes}m`;
}

function DotMap() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <GlobeCanvas tone="dark" />
    </div>
  );
}

export function VpsOverview({ id }: { id: string }) {
  const [vps, setVps] = useState<Vps>(
    () => initialVps.find((item) => item.id === id) ?? initialVps[0],
  );
  const [status, setStatus] = useState<VpsStatus>(vps.status);
  const [live, setLive] = useState<HostLive | null>(null);
  const [section, setSection] = useState("Overview");
  const [drawer, setDrawer] = useState(false);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [rebootOpen, setRebootOpen] = useState(false);
  const [rebooting, setRebooting] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    let alive = true;
    fetchVps(id).then((found) => {
      if (!alive || !found) return;
      setVps(found);
      setStatus(found.status);
    });
    return () => {
      alive = false;
    };
  }, [id]);

  useEffect(() => {
    if (id !== "1926845") return;
    let alive = true;
    function load() {
      fetchHostLive().then((data) => {
        if (!alive || !data) return;
        setLive(data);
        if (data.connected) {
          setStatus((current) => (current === "restarting" ? "running" : current));
        }
      });
    }
    load();
    const timer = window.setInterval(load, 15000);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [id]);

  useEffect(() => {
    if (!consoleOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setConsoleOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [consoleOpen]);

  useEffect(() => {
    return () => timers.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

  function showToast(text: string) {
    setToast(text);
    const timer = window.setTimeout(() => setToast(null), 3000);
    timers.current.push(timer);
  }

  async function confirmReboot() {
    setRebooting(true);
    const result = await apiRebootHost();
    setRebooting(false);
    if (!result?.scheduled) {
      showToast("Gagal menjadwalkan mulai ulang. Coba lagi.");
      return;
    }
    setRebootOpen(false);
    setStatus("restarting");
    showToast("Mulai ulang dijadwalkan. Server akan kembali dalam ±1 menit.");
  }

  async function copyText(value: string, key: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      setCopied(null);
    }
  }

  function selectSection(label: string) {
    setSection(label);
    setDrawer(false);
  }

  const liveConnected = Boolean(live?.connected);
  let displayMetrics = metrics;
  if (liveConnected && live) {
    const memTotal = live.memTotalMB ?? 0;
    const memUsed = live.memUsedMB ?? 0;
    const memPct = memTotal > 0 ? Math.round((memUsed / memTotal) * 100) : 0;
    const diskPct = live.diskUsagePct ?? 0;
    const cpuPct = live.cpuUsagePct ?? 0;
    const loadPct = live.cpuCores
      ? Math.min(100, Math.round(((live.load1 ?? 0) / live.cpuCores) * 100))
      : 0;
    displayMetrics = [
      {
        label: "Penggunaan CPU",
        value: String(cpuPct),
        unit: "%",
        sub: `${live.cpuCores ?? "-"} vCPU · real-time`,
        pct: Math.min(100, Math.max(0, cpuPct)),
      },
      {
        label: "Penggunaan memori",
        value: String(memPct),
        unit: "%",
        sub: `${(memUsed / 1024).toFixed(1)} / ${(memTotal / 1024).toFixed(1)} GB`,
        pct: Math.min(100, Math.max(0, memPct)),
      },
      {
        label: "Penggunaan disk",
        value: String(diskPct),
        unit: `/ ${live.diskTotalGB ?? 0} GB`,
        sub: `${live.diskUsedGB ?? 0} GB terpakai`,
        pct: Math.min(100, Math.max(0, diskPct)),
      },
      {
        label: "Waktu aktif",
        value: formatUptime(live.uptimeSeconds ?? 0),
        unit: "",
        sub: `Beban ${(live.load1 ?? 0).toFixed(2)} · ${live.kernel ?? "Linux"}`,
        pct: loadPct,
      },
    ];
  }

  return (
    <div className="min-h-screen bg-[#0B0914] text-[#F8F9FA]">
      <Topbar onMenu={() => setDrawer(true)} />

      <div className="flex">
        <nav
          aria-label="Menu utama"
          className="no-scrollbar sticky top-16 hidden h-[calc(100vh-4rem)] w-16 shrink-0 flex-col items-center gap-1 overflow-y-auto border-r border-white/5 bg-[#0B0914] py-3 lg:flex"
        >
          <a
            href="/vps"
            aria-label="Tanya AI"
            className="mb-2 inline-flex size-8 items-center justify-center rounded-full bg-[#673DE6] text-white"
          >
            <Sparkles aria-hidden className="size-4" />
          </a>
          {railItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              aria-label={item.label}
              title={item.label}
              className="inline-flex size-9 items-center justify-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white"
            >
              <item.icon aria-hidden className="size-4" />
            </a>
          ))}
          <a
            href="/vps"
            aria-label="VPS"
            title="VPS"
            aria-current="page"
            className="inline-flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white"
          >
            <Server aria-hidden className="size-4" />
          </a>
        </nav>

        <nav
          aria-label="Menu VPS"
          className="no-scrollbar sticky top-16 hidden h-[calc(100vh-4rem)] w-[264px] shrink-0 overflow-y-auto border-r border-white/5 bg-[#100D1B] px-3 py-4 lg:block"
        >
          {subnav.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => selectSection(item.key)}
              aria-current={section === item.key ? "page" : undefined}
              className={`flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm ${
                section === item.key
                  ? "bg-[#673DE6]/20 font-medium text-white ring-1 ring-[#8B5CF6]/40"
                  : "text-white/70 hover:bg-white/5 hover:text-white"
              }`}
            >
              <item.icon aria-hidden className="size-4 shrink-0" />
              <span className="truncate">{item.label}</span>
              <ChevronRight aria-hidden className="ml-auto size-3.5 text-white/40" />
            </button>
          ))}
        </nav>

        {drawer && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Tutup menu"
              onClick={() => setDrawer(false)}
              className="absolute inset-0 cursor-default bg-black/50"
            />
            <div className="absolute inset-y-0 left-0 w-[280px] overflow-y-auto bg-[#100D1B] p-3">
              <a
                href="/vps"
                className="mb-3 flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm text-white/70 hover:bg-white/5"
              >
                ← Daftar VPS
              </a>
              {subnav.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => selectSection(item.key)}
                  className={`flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm ${
                    section === item.key
                      ? "bg-[#673DE6]/20 font-medium text-white ring-1 ring-[#8B5CF6]/40"
                      : "text-white/70 hover:bg-white/5"
                  }`}
                >
                  <item.icon aria-hidden className="size-4" />
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <main className="relative min-w-0 flex-1 overflow-hidden">
          <DotMap />
          <div className="relative z-10 mx-auto w-full max-w-[1080px] px-5 py-8 sm:px-6">
            <a
              href="/vps"
              className="mb-4 inline-flex min-h-9 items-center text-sm text-white/60 hover:text-white lg:hidden"
            >
              ← VPS
            </a>

            {section !== "Overview" && (
              <h1 className="mb-5 text-2xl font-normal">
                {subnav.find((item) => item.key === section)?.label ?? section}
              </h1>
            )}

            {section === "Overview" ? (
              <>
                <h1 className="text-2xl font-normal">Ikhtisar</h1>

                <section className="mt-7">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold">Aplikasi saya</h2>
                    <button
                      type="button"
                      onClick={() => showToast("Menampilkan semua aplikasi.")}
                      className="inline-flex items-center gap-1 text-sm text-[#C2B4FF] hover:text-white"
                    >
                      Lihat semua
                      <ChevronRight aria-hidden className="size-4" />
                    </button>
                  </div>

                  <div className="mt-3 grid gap-4 lg:grid-cols-2">
                    {apps.map((app) => (
                      <div
                        key={app.name}
                        className="rounded-2xl border border-white/10 bg-[#171421] p-4"
                      >
                        <div className="flex items-start gap-3">
                          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#221E30] text-white">
                            <Boxes aria-hidden className="size-5" />
                          </span>
                          <div>
                            <p className="font-semibold">{app.name}</p>
                            <p className="mt-0.5 flex items-center gap-2 text-xs text-white/60">
                              {app.detail}
                              <span className="rounded-md bg-[#0F2A1B] px-1.5 py-0.5 text-[#4ADE80]">
                                Berjalan
                              </span>
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Options for ${app.name}`}
                            onClick={() => showToast(`${app.name}: menu aplikasi.`)}
                            className="ml-auto inline-flex size-8 items-center justify-center rounded-lg text-white/60 hover:bg-white/10"
                          >
                            <EllipsisVertical aria-hidden className="size-4" />
                          </button>
                        </div>
                        <div className="mt-4 flex items-center gap-4 text-sm">
                          <button
                            type="button"
                            onClick={() => showToast(`${app.name}: ${app.action}.`)}
                            className="inline-flex items-center gap-1 text-[#C2B4FF] hover:text-white"
                          >
                            {app.action}
                            {app.action === "App terminal" && (
                              <ExternalLink aria-hidden className="size-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="mt-4 rounded-2xl border border-white/10 bg-[#171421]">
                  <div className="flex flex-wrap items-center gap-3 border-b border-white/10 p-4">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#221E30] text-white">
                      <Monitor aria-hidden className="size-5" />
                    </span>
                    <div>
                      <p className="font-semibold">
                        {liveConnected && live?.hostname
                          ? live.hostname
                          : vps.name}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-white/60">
                        {liveConnected && live?.os ? live.os : vps.plan}
                        <StatusBadge status={status} />
                        {liveConnected && (
                          <span className="rounded-md bg-[#0F2A1B] px-2 py-0.5 text-[11px] font-medium text-[#4ADE80]">
                            Live · root SSH
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="ml-auto flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setRebootOpen(true)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-[#221E30] px-3 text-sm hover:bg-[#2A2540]"
                      >
                        <RotateCw aria-hidden className="size-3.5" />
                        Mulai ulang
                        <ChevronDown aria-hidden className="size-3.5 text-white/50" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConsoleOpen(true)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#8B5CF6] px-3 text-sm text-[#C2B4FF] hover:bg-[#241F35]"
                      >
                        Konsol web
                        <ExternalLink aria-hidden className="size-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
                    {displayMetrics.map((metric) => (
                      <div key={metric.label} className="rounded-xl bg-[#221E30] p-3.5">
                        <div className="flex items-center justify-between text-xs text-white/60">
                          <span>{metric.label}</span>
                          <ChevronRight aria-hidden className="size-3.5" />
                        </div>
                        <p className="mt-1 text-2xl font-semibold">
                          {metric.value}
                          <span className="ml-1 text-xs font-normal text-white/60">
                            {metric.unit}
                          </span>
                        </p>
                        <p className="text-[11px] text-white/50">{metric.sub}</p>
                        <div className="mt-2 h-1 rounded-full bg-white/10">
                          <div
                            className="h-1 rounded-full bg-[#8B5CF6]"
                            style={{ width: `${metric.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-x-10 border-t border-white/10 px-4 py-1 sm:grid-cols-2">
                    <div>
                      <div className="flex items-center justify-between gap-3 border-b border-white/5 py-3 text-sm">
                        <span className="text-white/60">Lokasi server</span>
                        <span className="flex items-center gap-2">
                          <MapPin aria-hidden className="size-3.5 text-white/40" />
                          {vps.region}
                          <button
                            type="button"
                            onClick={() => showToast("Lokasi server berhasil diubah.")}
                            className="text-[#C2B4FF] hover:text-white"
                          >
                            Ubah
                          </button>
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 border-b border-white/5 py-3 text-sm">
                        <span className="text-white/60">IP</span>
                        <span className="flex items-center gap-2">
                          <span className="tabular-nums">{vps.ip}</span>
                          <button
                            type="button"
                            aria-label="Salin IP"
                            onClick={() => copyText(vps.ip, "ip")}
                            className="text-white/50 hover:text-white"
                          >
                            {copied === "ip" ? (
                              <Check aria-hidden className="size-3.5 text-[#4ADE80]" />
                            ) : (
                              <Copy aria-hidden className="size-3.5" />
                            )}
                          </button>
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 border-b border-white/5 py-3 text-sm">
                        <span className="text-white/60">Nama pengguna SSH</span>
                        <span className="flex items-center gap-2">
                          root
                          <button
                            type="button"
                            aria-label="Salin nama pengguna SSH"
                            onClick={() => copyText("root", "ssh")}
                            className="text-white/50 hover:text-white"
                          >
                            {copied === "ssh" ? (
                              <Check aria-hidden className="size-3.5 text-[#4ADE80]" />
                            ) : (
                              <Copy aria-hidden className="size-3.5" />
                            )}
                          </button>
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-3 text-sm">
                        <span className="text-white/60">Password root</span>
                        <button
                          type="button"
                          onClick={() => showToast("Permintaan ubah password dikirim.")}
                          className="text-[#C2B4FF] hover:text-white"
                        >
                          Ubah
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-3 border-b border-white/5 py-3 text-sm">
                        <span className="text-white/60">Paket saat ini</span>
                        <span className="flex items-center gap-2">
                          {vps.plan}
                          <button
                            type="button"
                            onClick={() => showToast("Permintaan upgrade paket dikirim.")}
                            className="text-[#C2B4FF] hover:text-white"
                          >
                            Tingkatkan
                          </button>
                        </span>
                      </div>
                      {vps.price ? (
                        <div className="flex items-center justify-between gap-3 border-b border-white/5 py-3 text-sm">
                          <span className="text-white/60">Biaya langganan</span>
                          <span className="font-medium tabular-nums">
                            {rupiah(vps.price)}
                            <span className="text-white/50">
                              {" "}
                              / {vps.billingCycle === "yearly" ? "tahun" : "bulan"}
                            </span>
                          </span>
                        </div>
                      ) : null}
                      {vps.orderId ? (
                        <div className="flex items-center justify-between gap-3 border-b border-white/5 py-3 text-sm">
                          <span className="text-white/60">Pesanan</span>
                          <span className="font-mono text-xs text-white/80">
                            {vps.orderId}
                          </span>
                        </div>
                      ) : null}
                      <div className="flex items-center justify-between gap-3 border-b border-white/5 py-3 text-sm">
                        <span className="text-white/60">Tanggal kedaluwarsa</span>
                        <span className="flex items-center gap-2 tabular-nums">
                          {vps.expires}
                          <button
                            type="button"
                            onClick={() => showToast("Perpanjangan server diproses.")}
                            className="text-[#C2B4FF] hover:text-white"
                          >
                            Perpanjang
                          </button>
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 border-b border-white/5 py-3 text-sm">
                        <span className="text-white/60">Perpanjangan otomatis</span>
                        <span>Aktif</span>
                      </div>
                      <div className="flex items-center justify-between gap-3 py-3 text-sm">
                        <span className="text-white/60">Jadwal backup</span>
                        <span className="flex items-center gap-2">
                          Mingguan
                          <button
                            type="button"
                            onClick={() => showToast("Jadwal backup diperbarui.")}
                            className="text-[#C2B4FF] hover:text-white"
                          >
                            Ubah
                          </button>
                        </span>
                      </div>
                    </div>
                  </div>
                </section>

                {showUpgrade && (
                  <section className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#171421] p-4">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#221E30] text-white">
                      <Archive aria-hidden className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">
                        Tingkatkan ke backup harian otomatis
                      </p>
                      <p className="mt-0.5 text-xs text-white/60">
                        Lindungi data Anda setiap hari dengan backup otomatis dan
                        pemulihan cepat.
                      </p>
                    </div>
                    <div className="ml-auto flex items-center gap-3">
                      <p className="text-sm">
                        Rp104.900
                        <span className="text-xs text-white/50">/bln</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => showToast("Upgrade backup diproses.")}
                        className="inline-flex h-8 items-center rounded-lg bg-white px-4 text-sm font-semibold text-[#18181A] hover:bg-white/90"
                      >
                        Tingkatkan
                      </button>
                      <button
                        type="button"
                        aria-label="Tutup promo upgrade"
                        onClick={() => setShowUpgrade(false)}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-white/50 hover:bg-white/10 hover:text-white"
                      >
                        <X aria-hidden className="size-4" />
                      </button>
                    </div>
                  </section>
                )}

                <button
                  type="button"
                  onClick={() => showToast("Membuka pusat bantuan.")}
                  className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-[#171421] p-4 text-left hover:bg-[#1C1828]"
                >
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#221E30] text-white">
                    <BookOpen aria-hidden className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">
                      Bantuan & sumber daya
                    </span>
                    <span className="block text-xs text-white/60">
                      Jelajahi panduan, tips, dan bantuan AI untuk VPS Anda.
                    </span>
                  </span>
                  <ChevronRight aria-hidden className="ml-auto size-4 text-white/50" />
                </button>
              </>
            ) : section === "Settings" ? (
              <SettingsSection onToast={showToast} />
            ) : section === "OS & Panel" ? (
              <OsSection onToast={showToast} />
            ) : section === "Backups & Monitoring" ? (
              <BackupsSection onToast={showToast} />
            ) : section === "Security" ? (
              <SecuritySection onToast={showToast} />
            ) : section === "API" ? (
              <ApiSection onToast={showToast} />
            ) : section === "DNS Manager" ? (
              <DnsSection onToast={showToast} />
            ) : (
              <TutorialsSection onToast={showToast} />
            )}
          </div>
        </main>
      </div>

      {consoleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Tutup konsol"
            onClick={() => setConsoleOpen(false)}
            className="absolute inset-0 cursor-default bg-black/60"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Konsol web"
            className="relative w-full max-w-2xl rounded-xl border border-white/10 bg-[#0B0914] p-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2 text-xs text-white/60">
              <span>Konsol web — {vps.name}</span>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setConsoleOpen(false)}
                className="inline-flex size-7 items-center justify-center rounded-lg hover:bg-white/10"
              >
                <X aria-hidden className="size-4" />
              </button>
            </div>
            <ConsoleTerminal host={vps.name} />
            <p className="mt-2 text-[11px] text-white/40">
              Hostinger shell. Perintah dasar dijalankan melalui API.
            </p>
          </div>
        </div>
      )}

      {rebootOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Tutup dialog mulai ulang"
            onClick={() => !rebooting && setRebootOpen(false)}
            className="absolute inset-0 cursor-default bg-black/60"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reboot-title"
            className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#171421] p-5 text-white shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#3A2A0B] text-[#FBBF24]">
                <AlertTriangle aria-hidden className="size-5" />
              </span>
              <div>
                <h2 id="reboot-title" className="text-lg font-semibold">
                  Mulai ulang server?
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-white/60">
                  Server <span className="font-medium text-white/85">{live?.hostname ?? vps.name}</span>{" "}
                  akan dimulai ulang sekarang. Semua layanan dan panel tidak
                  akan tersedia selama sekitar 1–2 menit.
                </p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={rebooting}
                onClick={() => setRebootOpen(false)}
                className="inline-flex h-9 items-center rounded-lg border border-white/15 px-4 text-sm hover:bg-white/5 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={rebooting}
                onClick={confirmReboot}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#F4645F] px-4 text-sm font-semibold text-[#18181A] hover:brightness-105 disabled:opacity-60"
              >
                {rebooting && <Loader2 aria-hidden className="size-4 animate-spin" />}
                {rebooting ? "Menjadwalkan…" : "Ya, mulai ulang"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-white px-4 py-2 text-sm font-medium text-[#18181A] shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
