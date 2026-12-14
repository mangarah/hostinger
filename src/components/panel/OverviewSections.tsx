"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Archive,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Monitor,
  Plus,
  Shield,
  Trash2,
} from "lucide-react";
import { fetchSettings, saveSettings } from "@/lib/panel-api";

const card = "rounded-2xl border border-white/10 bg-[#171421] p-5";
const label = "block text-sm font-medium";
const field =
  "mt-1.5 h-10 w-full rounded-lg border border-white/15 bg-[#0F0D19] px-3 text-sm text-white outline-none focus:border-[#8B5CF6]";
const primary =
  "inline-flex h-9 items-center rounded-lg bg-[#673DE6] px-4 text-sm font-semibold text-white hover:bg-[#5B34CF]";
const ghost =
  "inline-flex h-9 items-center rounded-lg border border-white/15 px-4 text-sm hover:bg-white/5";
const muted = "text-sm text-white/60";

type Toast = (text: string) => void;

export function SettingsSection({ onToast }: { onToast: Toast }) {
  const [hostname, setHostname] = useState("srv1926845.namahost.example");
  const [timezone, setTimezone] = useState("Asia/Kuala_Lumpur");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings().then((settings) => {
      if (!settings) return;
      setHostname(settings.hostname);
      setTimezone(settings.timezone);
    });
  }, []);

  async function save() {
    setSaving(true);
    const saved = await saveSettings({ hostname, timezone });
    setSaving(false);
    onToast(saved ? "Settings saved." : "API offline — settings not saved.");
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className={`${card} lg:col-span-2`}>
        <h2 className="text-lg font-semibold">Main settings</h2>
        <p className={`${muted} mt-1`}>
          Nama host dan zona waktu server. Tersimpan di backend demo.
        </p>
      </section>

      <section className={card}>
        <label className={label}>
          Hostname
          <input
            value={hostname}
            onChange={(event) => setHostname(event.target.value)}
            className={field}
          />
        </label>
        <p className={`${muted} mt-2 text-xs`}>
          Gunakan huruf, angka, titik, dan strip.
        </p>
      </section>

      <section className={card}>
        <label className={label}>
          Timezone
          <select
            value={timezone}
            onChange={(event) => setTimezone(event.target.value)}
            className={field}
          >
            {[
              "Asia/Kuala_Lumpur",
              "Asia/Jakarta",
              "Asia/Singapore",
              "UTC",
            ].map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </label>
        <p className={`${muted} mt-2 text-xs`}>
          Dipakai untuk jadwal backup dan log.
        </p>
      </section>

      <div className="lg:col-span-2">
        <button type="button" onClick={save} disabled={saving} className={primary}>
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}

const oses = [
  { id: "ubuntu", name: "Ubuntu 24.04 LTS", note: "Direkomendasikan" },
  { id: "debian", name: "Debian 12", note: "Ringan" },
  { id: "alma", name: "AlmaLinux 9", note: "Kompatibel RHEL" },
];

export function OsSection({ onToast }: { onToast: Toast }) {
  const [selected, setSelected] = useState("ubuntu");
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="space-y-4">
      <section className={card}>
        <h2 className="text-lg font-semibold">Operating System</h2>
        <p className={`${muted} mt-1`}>
          Pilih OS yang dipasang ulang. Semua data server akan dihapus pada
          reinstall sungguhan.
        </p>

        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {oses.map((os) => (
            <button
              key={os.id}
              type="button"
              onClick={() => {
                setSelected(os.id);
                setConfirming(false);
              }}
              aria-pressed={selected === os.id}
              className={`rounded-xl border p-4 text-left ${
                selected === os.id
                  ? "border-[#8B5CF6] bg-[#241F35]"
                  : "border-white/10 bg-[#0F0D19] hover:bg-[#1C1828]"
              }`}
            >
              <Monitor aria-hidden className="size-5 text-white/60" />
              <p className="mt-2 text-sm font-medium">{os.name}</p>
              <p className="text-xs text-white/50">{os.note}</p>
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className={primary}
            onClick={() => setConfirming(true)}
          >
            Reinstall OS
          </button>
          {confirming && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#8B5CF6]/40 bg-[#241F35] px-3 py-2 text-xs">
              Reinstall {oses.find((os) => os.id === selected)?.name}? Data akan
              hilang.
              <button
                type="button"
                className="rounded-md bg-white px-2 py-1 font-semibold text-[#18181A]"
                onClick={() => {
                  setConfirming(false);
                  onToast("OS reinstall dijadwalkan (demo).");
                }}
              >
                Ya
              </button>
              <button
                type="button"
                className="rounded-md border border-white/20 px-2 py-1"
                onClick={() => setConfirming(false)}
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export function BackupsSection({ onToast }: { onToast: Toast }) {
  const [snapshots, setSnapshots] = useState([
    { id: 1, name: "weekly-2027-08-17", size: "4.2 GB" },
    { id: 2, name: "weekly-2027-08-10", size: "4.1 GB" },
  ]);

  function create() {
    const id = Date.now();
    setSnapshots((list) => [
      { id, name: `manual-${new Date().toISOString().slice(0, 10)}`, size: "4.3 GB" },
      ...list,
    ]);
    onToast("Snapshot dibuat (demo).");
  }

  return (
    <div className="space-y-4">
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Snapshots & Backups</h2>
            <p className={`${muted} mt-1`}>
              Backup mingguan otomatis. Snapshot manual tersimpan terpisah.
            </p>
          </div>
          <button type="button" className={primary} onClick={create}>
            <Plus aria-hidden className="mr-1.5 size-4" />
            Create snapshot
          </button>
        </div>

        <ul className="mt-4 divide-y divide-white/5">
          {snapshots.map((snapshot) => (
            <li
              key={snapshot.id}
              className="flex flex-wrap items-center gap-3 py-3 text-sm"
            >
              <Archive aria-hidden className="size-4 text-white/50" />
              <span className="font-medium">{snapshot.name}</span>
              <span className="text-xs text-white/50">{snapshot.size}</span>
              <div className="ml-auto flex gap-2">
                <button
                  type="button"
                  className={ghost}
                  onClick={() => onToast(`Restore ${snapshot.name} (demo).`)}
                >
                  Restore
                </button>
                <button
                  type="button"
                  aria-label={`Hapus ${snapshot.name}`}
                  className="inline-flex size-9 items-center justify-center rounded-lg border border-white/15 text-white/60 hover:bg-white/5"
                  onClick={() =>
                    setSnapshots((list) =>
                      list.filter((item) => item.id !== snapshot.id),
                    )
                  }
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function SecuritySection({ onToast }: { onToast: Toast }) {
  const [features, setFeatures] = useState({
    firewall: true,
    malware: true,
    ddos: true,
  });

  function toggle(key: keyof typeof features) {
    setFeatures((current) => {
      const next = { ...current, [key]: !current[key] };
      onToast(
        `${key === "ddos" ? "Anti-DDoS" : key === "malware" ? "Malware scanner" : "Firewall"} ${
          next[key] ? "enabled" : "disabled"
        }.`,
      );
      return next;
    });
  }

  return (
    <div className="space-y-4">
      <section className={card}>
        <h2 className="text-lg font-semibold">Security</h2>
        <p className={`${muted} mt-1`}>
          Proteksi dasar untuk server demo ini.
        </p>

        <ul className="mt-4 divide-y divide-white/5">
          {(
            [
              ["firewall", "Firewall", "Blokir port yang tidak dipakai."],
              ["malware", "Malware scanner", "Pindai file setiap minggu."],
              ["ddos", "Anti-DDoS", "Filter trafik berlebih otomatis."],
            ] as const
          ).map(([key, title, description]) => (
            <li key={key} className="flex items-center gap-3 py-4">
              <Shield aria-hidden className="size-4 text-white/50" />
              <div>
                <p className="text-sm font-medium">{title}</p>
                <p className="text-xs text-white/50">{description}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={features[key]}
                aria-label={title}
                onClick={() => toggle(key)}
                className={`ml-auto h-6 w-11 rounded-full p-0.5 ${
                  features[key] ? "bg-[#673DE6]" : "bg-white/15"
                }`}
              >
                <span
                  className={`block size-5 rounded-full bg-white transition-transform ${
                    features[key] ? "translate-x-5" : ""
                  }`}
                />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function ApiSection({ onToast }: { onToast: Toast }) {
  const [tokens, setTokens] = useState([
    { id: "1", name: "deploy-bot", value: "nh_live_8f2c1a" },
  ]);
  const [copied, setCopied] = useState<string | null>(null);

  async function copy(token: { id: string; value: string }) {
    try {
      await navigator.clipboard.writeText(token.value);
      setCopied(token.id);
      window.setTimeout(() => setCopied(null), 1500);
    } catch {
      onToast("Clipboard tidak tersedia.");
    }
  }

  function create() {
    const token = {
      id: String(Date.now()),
      name: `token-${tokens.length + 1}`,
      value: `nh_live_${Math.random().toString(16).slice(2, 10)}`,
    };
    setTokens((list) => [...list, token]);
    onToast("Token baru dibuat (demo).");
  }

  return (
    <div className="space-y-4">
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">API tokens</h2>
            <p className={`${muted} mt-1`}>
              Token untuk mengelola server dari CLI atau CI.
            </p>
          </div>
          <button type="button" className={primary} onClick={create}>
            <Plus aria-hidden className="mr-1.5 size-4" />
            Create token
          </button>
        </div>

        <ul className="mt-4 divide-y divide-white/5">
          {tokens.map((token) => (
            <li key={token.id} className="flex flex-wrap items-center gap-3 py-3">
              <span className="text-sm font-medium">{token.name}</span>
              <code className="rounded bg-[#0F0D19] px-2 py-1 text-xs text-white/60">
                {token.value.slice(0, 10)}…
              </code>
              <div className="ml-auto flex gap-2">
                <button
                  type="button"
                  className={ghost}
                  onClick={() => copy(token)}
                >
                  {copied === token.id ? (
                    <Check aria-hidden className="mr-1.5 size-4 text-[#4ADE80]" />
                  ) : (
                    <Copy aria-hidden className="mr-1.5 size-4" />
                  )}
                  Copy
                </button>
                <button
                  type="button"
                  className={ghost}
                  onClick={() => {
                    setTokens((list) =>
                      list.filter((item) => item.id !== token.id),
                    );
                    onToast("Token dicabut (demo).");
                  }}
                >
                  Revoke
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function DnsSection({ onToast }: { onToast: Toast }) {
  const [records, setRecords] = useState([
    { id: 1, type: "A", name: "@", value: "203.0.113.190", ttl: "3600" },
    { id: 2, type: "CNAME", name: "www", value: "srv1926845.namahost.example", ttl: "3600" },
    { id: 3, type: "MX", name: "@", value: "mail.namahost.example", ttl: "3600" },
  ]);
  const [type, setType] = useState("A");
  const [name, setName] = useState("");
  const [value, setValue] = useState("");

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !value.trim()) return;
    setRecords((list) => [
      ...list,
      { id: Date.now(), type, name: name.trim(), value: value.trim(), ttl: "3600" },
    ]);
    setName("");
    setValue("");
    onToast("DNS record ditambahkan (demo).");
  }

  return (
    <div className="space-y-4">
      <section className={card}>
        <h2 className="text-lg font-semibold">DNS Manager</h2>
        <p className={`${muted} mt-1`}>
          Record contoh. Perubahan tidak menyentuh DNS sungguhan.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-white/50">
              <tr>
                <th className="py-2">Type</th>
                <th className="py-2">Name</th>
                <th className="py-2">Value</th>
                <th className="py-2">TTL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {records.map((record) => (
                <tr key={record.id}>
                  <td className="py-2.5">{record.type}</td>
                  <td className="py-2.5">{record.name}</td>
                  <td className="py-2.5 text-white/70">{record.value}</td>
                  <td className="py-2.5 text-white/50">{record.ttl}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={add} className="mt-4 grid gap-3 sm:grid-cols-[100px_1fr_1fr_auto]">
          <label className="text-xs text-white/60">
            Type
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className={field}
            >
              {["A", "AAAA", "CNAME", "MX", "TXT"].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-white/60">
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="www"
              className={field}
            />
          </label>
          <label className="text-xs text-white/60">
            Value
            <input
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="203.0.113.190"
              className={field}
            />
          </label>
          <button type="submit" className={`${primary} self-end`}>
            Add record
          </button>
        </form>
      </section>
    </div>
  );
}

export function TutorialsSection({ onToast }: { onToast: Toast }) {
  const guides = [
    "Connect to your VPS with SSH",
    "Install Docker and run containers",
    "Set up automatic backups",
  ];

  return (
    <div className="space-y-4">
      <section className={card}>
        <h2 className="text-lg font-semibold">Tutorials</h2>
        <p className={`${muted} mt-1`}>
          Panduan singkat untuk memulai.
        </p>
        <ul className="mt-4 divide-y divide-white/5">
          {guides.map((guide) => (
            <li key={guide}>
              <button
                type="button"
                onClick={() => onToast(`Membuka panduan: ${guide} (demo).`)}
                className="flex min-h-11 w-full items-center gap-3 text-left text-sm hover:text-white"
              >
                <BookOpen aria-hidden className="size-4 text-white/50" />
                {guide}
                <ExternalLink aria-hidden className="ml-auto size-3.5 text-white/40" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
