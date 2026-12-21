"use client";

import { useState } from "react";
import {
  Activity,
  ChevronRight,
  Globe,
  Link as LinkIcon,
  Mail,
  Plus,
  Server,
  Sparkles,
} from "lucide-react";
import { viewCopy, viewLabel } from "./data";
import { panelIcons } from "./icons";

type Workspace = { columns: string[]; rows: string[][] };

const workspaces: Record<string, Workspace> = {
  Websites: {
    columns: ["Domain", "Type", "Status"],
    rows: [
      ["hostinger.example", "PHP", "Active"],
      ["toko.hostinger.example", "WordPress", "Active"],
    ],
  },
  Domains: {
    columns: ["Domain", "Expires", "Auto-renew"],
    rows: [
      ["hostinger.example", "2027-05-01", "On"],
      ["toko.example", "2027-09-12", "On"],
    ],
  },
  Emails: {
    columns: ["Mailbox", "Quota", "Status"],
    rows: [
      ["halo@hostinger.example", "2 GB", "Active"],
      ["order@hostinger.example", "1 GB", "Active"],
    ],
  },
  "Expert help": {
    columns: ["Request", "Expert", "Status"],
    rows: [["Landing page review", "Rani", "In progress"]],
  },
  "More services": {
    columns: ["Service", "Price", "Status"],
    rows: [
      ["SEO toolkit", "Rp49.000/mo", "Active"],
      ["CDN Pro", "Rp29.000/mo", "Active"],
    ],
  },
  "AI Builder": {
    columns: ["Project", "Model", "Status"],
    rows: [["Landing store", "GPT", "Draft"]],
  },
  Ecommerce: {
    columns: ["Store", "Orders", "Status"],
    rows: [["toko.hostinger.example", "12", "Live"]],
  },
  "Managed apps": {
    columns: ["App", "Version", "Status"],
    rows: [
      ["WordPress", "6.6", "Running"],
      ["Node.js", "22", "Running"],
    ],
  },
  "Email & WhatsApp": {
    columns: ["Campaign", "Audience", "Status"],
    rows: [["Promo Agustus", "240", "Sent"]],
  },
  "Google Ads": {
    columns: ["Campaign", "Budget", "Status"],
    rows: [["Search brand", "Rp50.000/day", "Paused"]],
  },
  "GPU & LLM": {
    columns: ["Instance", "GPU", "Status"],
    rows: [["llm-01", "RTX 4090", "Running"]],
  },
  API: {
    columns: ["Token", "Scope", "Created"],
    rows: [["deploy-bot", "vps:write", "2027-08-01"]],
  },
  "AI Router": {
    columns: ["Route", "Model", "Status"],
    rows: [["support", "gpt", "Active"]],
  },
  Previews: {
    columns: ["Preview", "Branch", "Status"],
    rows: [["landing-v2", "main", "Ready"]],
  },
};

const homeCards = [
  { label: "Websites", value: "2", note: "Situs aktif", icon: Globe },
  { label: "Domains", value: "2", note: "Terdaftar", icon: LinkIcon },
  { label: "Emails", value: "2", note: "Kotak email", icon: Mail },
  { label: "VPS", value: "0", note: "Server", icon: Server },
] as const;

const activity = [
  {
    text: "VPS srv1926845 dimulai ulang",
    time: "2 jam lalu",
    tone: "bg-[#3B82F6]/15 text-[#93C5FD]",
    icon: Server,
  },
  {
    text: "Snapshot mingguan dibuat",
    time: "1 hari lalu",
    tone: "bg-[#22C55E]/15 text-[#86EFAC]",
    icon: Activity,
  },
  {
    text: "Domain hostinger.example diperpanjang",
    time: "3 hari lalu",
    tone: "bg-[#673DE6]/20 text-[#C2B4FF]",
    icon: LinkIcon,
  },
];

const statusTones: Record<string, string> = {
  Active: "bg-[#22C55E]/15 text-[#86EFAC]",
  Running: "bg-[#22C55E]/15 text-[#86EFAC]",
  Live: "bg-[#22C55E]/15 text-[#86EFAC]",
  Ready: "bg-[#22C55E]/15 text-[#86EFAC]",
  Sent: "bg-[#3B82F6]/15 text-[#93C5FD]",
  On: "bg-[#3B82F6]/15 text-[#93C5FD]",
  "In progress": "bg-[#F59E0B]/15 text-[#FCD34D]",
  Paused: "bg-[#F59E0B]/15 text-[#FCD34D]",
  Draft: "bg-white/10 text-white/65",
};

const columnLabels: Record<string, string> = {
  Domain: "Domain",
  Type: "Tipe",
  Status: "Status",
  Expires: "Kedaluwarsa",
  "Auto-renew": "Perpanjangan otomatis",
  Mailbox: "Kotak surat",
  Quota: "Kuota",
  Request: "Permintaan",
  Expert: "Ahli",
  Service: "Layanan",
  Price: "Harga",
  Project: "Proyek",
  Model: "Model",
  Store: "Toko",
  Orders: "Pesanan",
  App: "Aplikasi",
  Version: "Versi",
  Campaign: "Kampanye",
  Audience: "Audiens",
  Budget: "Anggaran",
  Instance: "Instans",
  GPU: "GPU",
  Token: "Token",
  Scope: "Cakupan",
  Created: "Dibuat",
  Route: "Rute",
  Preview: "Pratinjau",
  Branch: "Branch",
};

const statusLabels: Record<string, string> = {
  Active: "Aktif",
  Running: "Berjalan",
  Live: "Aktif",
  Ready: "Siap",
  Sent: "Terkirim",
  On: "Aktif",
  "In progress": "Diproses",
  Paused: "Dijeda",
  Draft: "Draf",
};

export function PanelPage({
  label,
  onSelect,
  vpsCount,
}: {
  label: string;
  onSelect: (label: string) => void;
  vpsCount: number;
}) {
  const [rows, setRows] = useState<string[][]>(workspaces[label]?.rows ?? []);
  const copy = viewCopy[label] ?? {
    title: label,
    description: "Halaman ini belum tersedia.",
    icon: "package",
  };
  const Icon = panelIcons[copy.icon] ?? panelIcons.package;

  if (label === "Home") {
    return (
      <div>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[28px] font-semibold leading-tight tracking-tight">
              Beranda
            </h1>
            <p className="mt-1 text-sm text-white/55">
              Ringkasan akun dan aktivitas terbaru Anda.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#673DE6]/20 px-3 py-1.5 text-xs font-medium text-[#C2B4FF]">
            <Sparkles aria-hidden className="size-3.5" />
            Akun aktif
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {homeCards.map((card) => {
            const CardIcon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-2xl border border-white/10 bg-[#171421] p-4 transition hover:border-[#8B5CF6]/40 hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.5)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm text-white/55">
                    <span className="inline-flex size-8 items-center justify-center rounded-xl bg-[#673DE6]/20 text-[#C2B4FF]">
                      <CardIcon aria-hidden className="size-4" />
                    </span>
                    {viewLabel(card.label)}
                  </span>
                </div>
                <p className="mt-3 text-[26px] font-semibold leading-none tabular-nums">
                  {card.label === "VPS" ? vpsCount : card.value}
                </p>
                <p className="mt-1.5 text-xs text-white/45">{card.note}</p>
                <button
                  type="button"
                  onClick={() => onSelect(card.label)}
                  className="mt-4 inline-flex min-h-9 items-center gap-1 rounded-lg text-sm font-semibold text-[#C2B4FF] transition hover:text-white"
                >
                  Buka
                  <ChevronRight aria-hidden className="size-4" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-2xl border border-white/10 bg-[#171421]">
            <h2 className="border-b border-white/10 px-5 py-3.5 text-sm font-semibold">
              Aktivitas terbaru
            </h2>
            <ul className="divide-y divide-white/10 text-sm">
              {activity.map((item) => (
                <li key={item.text} className="flex items-center gap-3 px-5 py-3.5">
                  <span
                    className={`inline-flex size-8 shrink-0 items-center justify-center rounded-xl ${item.tone}`}
                  >
                    <item.icon aria-hidden className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1 text-white/80">
                    {item.text}
                  </span>
                  <span className="shrink-0 text-xs text-white/45">
                    {item.time}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-[#241C44] to-[#171030] p-5 text-white shadow-[0_10px_30px_-16px_rgba(17,12,41,0.8)]">
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-white/10 text-[#C2B4FF]">
              <Sparkles aria-hidden className="size-4" />
            </span>
            <h2 className="mt-3 text-base font-semibold">Butuh server baru?</h2>
            <p className="mt-1 text-sm leading-relaxed text-white/65">
              Pilih paket KVM, tentukan lokasi, lalu selesaikan pembayaran
              lewat QRIS.
            </p>
            <button
              type="button"
              onClick={() => onSelect("VPS")}
              className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#673DE6] px-4 text-sm font-semibold text-white transition hover:bg-[#5B34CF]"
            >
              Buka daftar server
              <ChevronRight aria-hidden className="size-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const workspace = workspaces[label];

  if (!workspace) {
    return (
      <div>
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight">
          {viewLabel(copy.title)}
        </h1>
        <p className="mt-1 text-sm text-white/55">{copy.description}</p>
        <div className="mt-6 rounded-3xl border border-white/10 bg-[#171421] px-6 py-14 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#673DE6]/20 text-[#C2B4FF]">
            <Icon aria-hidden className="size-7" />
          </span>
          <h2 className="mt-4 text-lg font-semibold">Segera hadir</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-white/55">
            Halaman {viewLabel(label)} sedang disiapkan dan akan segera tersedia.
          </p>
          <button
            type="button"
            onClick={() => onSelect("VPS")}
            className="mt-5 inline-flex h-10 items-center rounded-xl bg-[#673DE6] px-4 text-sm font-semibold text-white transition hover:bg-[#5B34CF]"
          >
            Buka VPS
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight tracking-tight">
            {viewLabel(copy.title)}
          </h1>
          <p className="mt-1 text-sm text-white/55">{copy.description}</p>
        </div>
        <button
          type="button"
          onClick={() =>
            setRows((list) => [
              ...list,
              [
                "new-item",
                "Draft",
                ...Array(Math.max(0, workspace.columns.length - 3)).fill("—"),
              ].slice(0, workspace.columns.length),
            ])
          }
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#673DE6] px-4 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(103,61,230,0.7)] transition hover:bg-[#5B34CF]"
        >
          <Plus aria-hidden className="size-4" />
          Buat
        </button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-3xl border border-white/10 bg-[#171421]">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-white/10 text-xs text-white/55">
            <tr>
              {workspace.columns.map((column) => (
                <th key={column} className="px-5 py-3.5 font-medium">
                  {columnLabels[column] ?? column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.map((row, index) => (
              <tr key={index} className="transition hover:bg-white/[0.03]">
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className={`px-5 py-3.5 ${
                      cellIndex === 0
                        ? "font-medium"
                        : "text-white/55"
                    }`}
                  >
                    {cellIndex === row.length - 1 && statusTones[cell] ? (
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusTones[cell]}`}
                      >
                        {statusLabels[cell] ?? cell}
                      </span>
                    ) : (
                      cell
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={workspace.columns.length}
                  className="px-5 py-10 text-center text-sm text-white/55"
                >
                  Belum ada data. Klik Buat untuk menambah.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
