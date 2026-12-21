"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

type Props = { host: string };

export function ConsoleTerminal({ host }: Props) {
  const [lines, setLines] = useState<string[]>([
    `Terhubung ke ${host} (Hostinger shell). Ketik "help" untuk daftar perintah.`,
  ]);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const command = value.trim();
    if (!command || busy) return;

    setValue("");

    if (command === "clear") {
      setLines([]);
      inputRef.current?.focus();
      return;
    }

    setLines((current) => [...current, `root@srv:~# ${command}`]);
    setBusy(true);

    try {
      const response = await fetch("/api/console", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command }),
      });
      if (!response.ok) throw new Error("bad response");
      const data = (await response.json()) as { output: string };
      if (data.output) {
        setLines((current) => [...current, ...data.output.split("\n")]);
      }
    } catch {
      setLines((current) => [
        ...current,
        "Tidak dapat terhubung ke server. Coba lagi.",
      ]);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div
      className="mt-3 h-64 cursor-text overflow-y-auto rounded-lg bg-[#05040A] p-3 font-mono text-xs text-[#4ADE80]"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="mb-1 text-white/50">
        Hostinger shell — perintah dasar dijalankan melalui API.
      </div>
      {lines.map((line, index) => (
        <div
          key={index}
          className={`whitespace-pre-wrap ${
            line.startsWith("root@srv:~#") ? "text-white/80" : ""
          }`}
        >
          {line}
        </div>
      ))}

      <form onSubmit={submit} className="mt-1 flex items-center gap-2">
        <span className="shrink-0 text-white/70">root@srv:~#</span>
        <input
          ref={inputRef}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-label="Terminal input"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          disabled={busy}
          className="w-full bg-transparent text-[#4ADE80] outline-none disabled:opacity-60"
        />
      </form>
      <div ref={endRef} />
    </div>
  );
}
