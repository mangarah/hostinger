"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Copy,
  EllipsisVertical,
  Monitor,
  Plus,
  Play,
  RotateCw,
  Square,
  X,
} from "lucide-react";
import { plans, regions, type Vps, type VpsStatus } from "./data";

const statusStyles: Record<
  VpsStatus,
  { label: string; text: string; dot: string }
> = {
  running: { label: "Running", text: "text-[#18181A]", dot: "text-[#16A34A]" },
  stopped: { label: "Stopped", text: "text-[#6B6B7B]", dot: "text-[#A1A1AA]" },
  restarting: {
    label: "Restarting…",
    text: "text-[#92400E]",
    dot: "text-[#D97706]",
  },
};

function Status({ status }: { status: VpsStatus }) {
  const style = statusStyles[status];
  return (
    <span className={`inline-flex items-center gap-2 text-sm ${style.text}`}>
      <CircleCheck aria-hidden className={`size-4 ${style.dot}`} />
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
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!dialogOpen) return;
    if (step === 2) nameRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setDialogOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [dialogOpen, step]);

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

  const rows = sort
    ? [...vps].sort((a, b) => {
        const left = a[sort.key];
        const right = b[sort.key];
        return sort.asc
          ? String(left).localeCompare(String(right))
          : String(right).localeCompare(String(left));
      })
    : vps;

  const columns: { key: SortKey; label: string }[] = [
    { key: "name", label: "Details" },
    { key: "ip", label: "IP address" },
    { key: "status", label: "Status" },
    { key: "expires", label: "Expiration date" },
  ];

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-normal">VPS</h1>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <button
              type="button"
              aria-expanded={agentOpen}
              onClick={() => setAgentOpen((open) => !open)}
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-white px-3 text-sm font-medium shadow-[0_0_0_1px_rgba(0,0,0,0.08)] hover:bg-[#FAFAFB]"
            >
              <span aria-hidden className="flex -space-x-1">
                <span className="inline-flex size-4 items-center justify-center rounded-full bg-[#1D1B2E] text-[8px] font-bold text-white">
                  C
                </span>
                <span className="inline-flex size-4 items-center justify-center rounded-full bg-[#673DE6] text-[8px] font-bold text-white">
                  V
                </span>
              </span>
              Connect your coding agent
              <ChevronDown aria-hidden className="size-4 text-[#6B6B7B]" />
            </button>
            {agentOpen && (
              <div className="absolute right-0 top-full z-30 mt-2 w-56 rounded-xl border border-black/5 bg-white p-1 shadow-xl">
                {["Cursor", "VS Code", "CLI / SSH"].map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setAgentOpen(false)}
                    className="flex min-h-9 w-full items-center rounded-lg px-3 text-left text-sm hover:bg-[#F5F5F6]"
                  >
                    {label}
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
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#673DE6] px-4 text-sm font-semibold text-white hover:bg-[#5B34CF]"
          >
            <Plus aria-hidden className="size-4" />
            Get VPS
          </button>
        </div>
      </div>

      <section className="rounded-3xl bg-white">
        <div className="hidden grid-cols-[minmax(220px,1.6fr)_1.1fr_0.9fr_1fr_auto] items-center gap-4 px-4 py-3 text-xs text-[#6B6B7B] lg:grid">
          {columns.map((column) => (
            <button
              key={column.key}
              type="button"
              onClick={() => toggleSort(column.key)}
              className="flex items-center gap-1 text-left hover:text-[#18181A]"
            >
              {column.label}
              <ArrowUpDown aria-hidden className="size-3" />
            </button>
          ))}
          <span />
        </div>

        <ul id="vps-list">
          {rows.map((server) => {
            const isOpen = expanded === server.id;
            return (
              <li key={server.id} id={`vps-${server.id}`} className="border-t border-[#EDEDF0]">
                <div className="grid gap-3 px-4 py-4 lg:grid-cols-[minmax(220px,1.6fr)_1.1fr_0.9fr_1fr_auto] lg:items-center lg:gap-4 lg:py-5">
                  <div className="flex min-w-0 items-center gap-2">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-label={`Details for ${server.name}`}
                      onClick={() => setExpanded(isOpen ? null : server.id)}
                      className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-[#6B6B7B] hover:bg-[#F5F5F6]"
                    >
                      <ChevronRight
                        aria-hidden
                        className={`size-4 transition-transform duration-150 ${
                          isOpen ? "rotate-90" : ""
                        }`}
                      />
                    </button>
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F2EFFE] text-[#673DE6]">
                      <Monitor aria-hidden className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{server.name}</p>
                      <p className="text-xs text-[#6B6B7B]">{server.plan}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-sm">
                    <span className="tabular-nums">{server.ip}</span>
                    <button
                      type="button"
                      onClick={() => copyIp(server)}
                      aria-label={`Copy IP ${server.name}`}
                      className="inline-flex size-7 items-center justify-center rounded-lg text-[#6B6B7B] hover:bg-[#F5F5F6]"
                    >
                      {copied === server.id ? (
                        <Check aria-hidden className="size-4 text-[#16A34A]" />
                      ) : (
                        <Copy aria-hidden className="size-4" />
                      )}
                    </button>
                    <span className="sr-only" aria-live="polite">
                      {copied === server.id ? "IP copied" : ""}
                    </span>
                  </div>

                  <div>
                    <Status status={server.status} />
                  </div>

                  <div>
                    <span className="rounded-lg bg-[#F5F5F6] px-3 py-1.5 text-xs tabular-nums">
                      {server.expires}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 lg:justify-end">
                    <a
                      href={`/vps/${server.id}/overview`}
                      className="inline-flex h-8 items-center rounded-xl bg-white px-3 text-sm font-bold text-[#673DE6] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] hover:bg-[#FAF8FF]"
                    >
                      Manage
                    </a>
                    <div className="relative">
                      <button
                        type="button"
                        aria-label={`Opsi ${server.name}`}
                        aria-expanded={menuOpen === server.id}
                        onClick={() =>
                          setMenuOpen(menuOpen === server.id ? null : server.id)
                        }
                        className="inline-flex size-8 items-center justify-center rounded-xl text-[#3F3F4E] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] hover:bg-[#F5F5F6]"
                      >
                        <EllipsisVertical aria-hidden className="size-4" />
                      </button>
                      {menuOpen === server.id && (
                        <div className="absolute right-0 top-full z-30 mt-1 w-40 rounded-xl border border-black/5 bg-white p-1 shadow-xl">
                          <button
                            type="button"
                            onClick={() => {
                              onRestart(server.id);
                              setMenuOpen(null);
                            }}
                            className="flex min-h-9 w-full items-center rounded-lg px-3 text-left text-sm hover:bg-[#F5F5F6]"
                          >
                            Restart
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onStatus(server.id, "stopped");
                              setMenuOpen(null);
                            }}
                            className="flex min-h-9 w-full items-center rounded-lg px-3 text-left text-sm hover:bg-[#F5F5F6]"
                          >
                            Stop
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setExpanded(server.id);
                              setMenuOpen(null);
                            }}
                            className="flex min-h-9 w-full items-center rounded-lg px-3 text-left text-sm hover:bg-[#F5F5F6]"
                          >
                            View details
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {isOpen && (
                  <div className="grid gap-4 border-t border-[#EDEDF0] bg-[#FAFAFB] px-4 py-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-xs text-[#6B6B7B]">Location</p>
                      <p className="mt-0.5">{server.region}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B6B7B]">Specifications</p>
                      <p className="mt-0.5">
                        {server.cpu} · {server.ram} · {server.disk}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6B6B7B]">Expiration date</p>
                      <p className="mt-0.5 tabular-nums">{server.expires}</p>
                    </div>
                    <div className="flex items-end justify-start gap-2 lg:justify-end">
                      {server.status === "running" ? (
                        <button
                          type="button"
                          aria-label={`Stop ${server.name}`}
                          onClick={() => onStatus(server.id, "stopped")}
                          className="inline-flex h-8 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-[#92400E] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] hover:bg-[#FFFBEB]"
                        >
                          <Square aria-hidden className="size-3.5" />
                          Stop
                        </button>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Start ${server.name}`}
                          disabled={server.status === "restarting"}
                          onClick={() => onStatus(server.id, "running")}
                          className="inline-flex h-8 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-[#15803D] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] hover:bg-[#F0FDF4] disabled:opacity-50"
                        >
                          <Play aria-hidden className="size-3.5" />
                          Start
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label={`Restart ${server.name}`}
                        disabled={server.status === "restarting"}
                        onClick={() => onRestart(server.id)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-xl px-3 text-sm font-medium shadow-[0_0_0_1px_rgba(0,0,0,0.1)] hover:bg-[#F5F5F6] disabled:opacity-50"
                      >
                        <RotateCw aria-hidden className="size-3.5" />
                        Restart
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {vps.length === 0 && (
          <p className="border-t border-[#EDEDF0] px-4 py-8 text-sm text-[#6B6B7B]">
            Belum ada VPS. Klik Get VPS untuk memesan.
          </p>
        )}
      </section>

      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close dialog"
            onClick={() => setDialogOpen(false)}
            className="absolute inset-0 cursor-default bg-[#110C29]/50"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="buat-vps-judul"
            className="relative w-full max-w-md rounded-2xl bg-white p-6 text-[#18181A] shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="buat-vps-judul" className="text-lg font-semibold">
                  Create VPS
                </h2>
                <p className="mt-1 text-sm text-[#6B6B7B]">
                  Bayar dengan QRIS setelah data ini disimpan.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setDialogOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-lg hover:bg-[#F5F5F6]"
              >
                <X aria-hidden className="size-4" />
              </button>
            </div>

            <form onSubmit={submit} className="mt-5 space-y-4">
              <ol className="flex gap-1.5 text-[11px] font-medium">
                {["Plan", "Location", "Name"].map((title, index) => (
                  <li
                    key={title}
                    aria-current={step === index ? "step" : undefined}
                    className={`flex-1 rounded-full px-2 py-1 text-center ${
                      step === index
                        ? "bg-[#673DE6] text-white"
                        : "bg-[#F5F5F6] text-[#6B6B7B]"
                    }`}
                  >
                    {index + 1}. {title}
                  </li>
                ))}
              </ol>

              {step === 0 && (
                <div className="space-y-2">
                  {plans.map((plan) => (
                    <button
                      key={plan.id}
                      type="button"
                      aria-pressed={planId === plan.id}
                      onClick={() => setPlanId(plan.id)}
                      className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm ${
                        planId === plan.id
                          ? "border-[#673DE6] bg-[#FAF8FF]"
                          : "border-[#DEDEE3] hover:bg-[#FAFAFB]"
                      }`}
                    >
                      <span>
                        <span className="font-semibold">{plan.label}</span>
                        <span className="block text-xs text-[#6B6B7B]">
                          {plan.cpu} · {plan.ram} · {plan.disk}
                        </span>
                      </span>
                      <span className="text-xs text-[#6B6B7B]">
                        Rp{plan.id === "kvm1" ? "49.900" : plan.id === "kvm2" ? "89.900" : "179.900"}
                        /mo
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {step === 1 && (
                <div className="grid grid-cols-2 gap-2">
                  {regions.map((item) => (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={region === item}
                      onClick={() => setRegion(item)}
                      className={`rounded-xl border px-3 py-3 text-sm ${
                        region === item
                          ? "border-[#673DE6] bg-[#FAF8FF] font-medium"
                          : "border-[#DEDEE3] hover:bg-[#FAFAFB]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              )}

              {step === 2 && (
                <>
                  <label className="block text-sm font-medium">
                    Server name
                    <input
                      ref={nameRef}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      required
                      pattern="[a-zA-Z0-9-]{3,40}"
                      title="Huruf, angka, strip (3–40 karakter)"
                      placeholder="srv-jakarta-02"
                      className="mt-1.5 h-10 w-full rounded-lg border border-[#DEDEE3] px-3 text-sm font-normal outline-none focus:border-[#673DE6]"
                    />
                  </label>
                  <dl className="rounded-xl bg-[#F5F5F6] p-3 text-sm">
                    <div className="flex justify-between py-0.5">
                      <dt className="text-[#6B6B7B]">Plan</dt>
                      <dd>{plans.find((plan) => plan.id === planId)?.label}</dd>
                    </div>
                    <div className="flex justify-between py-0.5">
                      <dt className="text-[#6B6B7B]">Location</dt>
                      <dd>{region}</dd>
                    </div>
                  </dl>
                </>
              )}

              <div className="flex justify-end gap-2 pt-1">
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium shadow-[0_0_0_1px_rgba(0,0,0,0.12)] hover:bg-[#F5F5F6]"
                  >
                    Back
                  </button>
                )}
                <button
                  type="submit"
                  className="inline-flex h-10 items-center rounded-lg bg-[#673DE6] px-4 text-sm font-semibold text-white hover:bg-[#5B34CF]"
                >
                  {step < 2 ? "Continue" : "Lanjut bayar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
