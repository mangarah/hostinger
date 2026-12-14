"use client";

import { useState } from "react";
import { ChevronRight, Plus } from "lucide-react";
import { viewCopy } from "./data";
import { panelIcons } from "./icons";

type Workspace = { columns: string[]; rows: string[][] };

const workspaces: Record<string, Workspace> = {
  Websites: {
    columns: ["Domain", "Type", "Status"],
    rows: [
      ["namahost.example", "PHP", "Active"],
      ["toko.namahost.example", "WordPress", "Active"],
    ],
  },
  Domains: {
    columns: ["Domain", "Expires", "Auto-renew"],
    rows: [
      ["namahost.example", "2027-05-01", "On"],
      ["toko.example", "2027-09-12", "On"],
    ],
  },
  Emails: {
    columns: ["Mailbox", "Quota", "Status"],
    rows: [
      ["halo@namahost.example", "2 GB", "Active"],
      ["order@namahost.example", "1 GB", "Active"],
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
    rows: [["Landing store", "GPT demo", "Draft"]],
  },
  Ecommerce: {
    columns: ["Store", "Orders", "Status"],
    rows: [["toko.namahost.example", "12", "Live"]],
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
    rows: [["support", "gpt-demo", "Active"]],
  },
  Previews: {
    columns: ["Preview", "Branch", "Status"],
    rows: [["landing-v2", "main", "Ready"]],
  },
};

const homeCards = [
  { label: "Websites", value: "2", note: "Situs aktif" },
  { label: "Domains", value: "2", note: "Terdaftar" },
  { label: "Emails", value: "2", note: "Kotak email" },
  { label: "VPS", value: "0", note: "Server" },
] as const;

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
    description: "Demo page in this training clone.",
    icon: "package",
  };
  const Icon = panelIcons[copy.icon] ?? panelIcons.package;

  if (label === "Home") {
    return (
      <div>
        <h1 className="text-2xl font-normal">Home</h1>
        <p className="mt-1 text-sm text-[#6B6B7B]">
          Ringkasan akun demo. Semua angka fiktif.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {homeCards.map((card) => {
            const CardIcon = panelIcons[
              card.label === "VPS"
                ? "server"
                : card.label === "Emails"
                  ? "mail"
                  : card.label === "Domains"
                    ? "link"
                    : "globe"
            ];
            return (
              <div
                key={card.label}
                className="rounded-2xl border border-[#E7E7EA] bg-white p-4"
              >
                <div className="flex items-center gap-2 text-sm text-[#6B6B7B]">
                  <span className="inline-flex size-8 items-center justify-center rounded-lg bg-[#F2EFFE] text-[#673DE6]">
                    <CardIcon aria-hidden className="size-4" />
                  </span>
                  {card.label}
                </div>
                <p className="mt-3 text-2xl font-semibold">
                  {card.label === "VPS" ? vpsCount : card.value}
                </p>
                <p className="text-xs text-[#8A8A99]">{card.note}</p>
                <button
                  type="button"
                  onClick={() => onSelect(card.label)}
                  className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-[#673DE6] hover:text-[#5B34CF]"
                >
                  Open
                  <ChevronRight aria-hidden className="size-4" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-4 rounded-2xl border border-[#E7E7EA] bg-white">
          <h2 className="border-b border-[#EDEDF0] px-4 py-3 text-sm font-semibold">
            Recent activity
          </h2>
          <ul className="divide-y divide-[#EDEDF0] text-sm">
            {[
              "VPS srv1926845 di-reboot · 2 jam lalu",
              "Snapshot mingguan dibuat · 1 hari lalu",
              "Domain namahost.example diperpanjang · 3 hari lalu",
            ].map((item) => (
              <li key={item} className="px-4 py-3 text-[#3F3F4E]">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  const workspace = workspaces[label];

  if (!workspace) {
    return (
      <div>
        <h1 className="text-2xl font-normal">{copy.title}</h1>
        <p className="mt-1 text-sm text-[#6B6B7B]">{copy.description}</p>
        <div className="mt-6 rounded-3xl bg-white px-6 py-14 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#F2EFFE] text-[#673DE6]">
            <Icon aria-hidden className="size-7" />
          </span>
          <h2 className="mt-4 text-lg font-semibold">Demo page</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[#6B6B7B]">
            This menu works, but the {label} page is not built in this training
            clone.
          </p>
          <button
            type="button"
            onClick={() => onSelect("VPS")}
            className="mt-5 inline-flex h-9 items-center rounded-xl bg-[#673DE6] px-4 text-sm font-semibold text-white hover:bg-[#5B34CF]"
          >
            Open VPS
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-normal">{copy.title}</h1>
          <p className="mt-1 text-sm text-[#6B6B7B]">{copy.description}</p>
        </div>
        <button
          type="button"
          onClick={() =>
            setRows((list) => [
              ...list,
              ["new-item", "Draft", ...Array(Math.max(0, workspace.columns.length - 3)).fill("—")].slice(0, workspace.columns.length),
            ])
          }
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#673DE6] px-4 text-sm font-semibold text-white hover:bg-[#5B34CF]"
        >
          <Plus aria-hidden className="size-4" />
          Create
        </button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-3xl bg-white">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="text-xs text-[#6B6B7B]">
            <tr>
              {workspace.columns.map((column) => (
                <th key={column} className="px-4 py-3 font-medium">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDEDF0]">
            {rows.map((row, index) => (
              <tr key={index}>
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className={`px-4 py-3 ${cellIndex === 0 ? "font-medium" : "text-[#6B6B7B]"}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
