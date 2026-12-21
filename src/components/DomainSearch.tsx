"use client";

import { useRef, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { domain } from "@/data/content";
import { isAvailable, isValidDomainName, normalizeDomainName } from "@/lib/domain";

type Status = "idle" | "invalid" | "loading" | "result";
type Result = { domain: string; price: string; available: boolean };

export function DomainSearch() {
  const [name, setName] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [results, setResults] = useState<Result[]>([]);
  const timer = useRef<number | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = normalizeDomainName(name);

    if (timer.current) window.clearTimeout(timer.current);

    if (!isValidDomainName(value)) {
      setStatus("invalid");
      setResults([]);
      return;
    }

    setStatus("loading");
    timer.current = window.setTimeout(() => {
      setResults(
        domain.tlds.map((item) => ({
          domain: `${value}${item.tld}`,
          price: item.price,
          available: isAvailable(value, item.tld),
        })),
      );
      setStatus("result");
    }, 400);
  }

  return (
    <form
      id="domain"
      onSubmit={onSubmit}
      noValidate
      className="mx-auto w-full max-w-[720px] text-left"
    >
      <label htmlFor="domain-input" className="sr-only">
        Nama domain
      </label>
      <div className="flex items-center gap-2 rounded-full border border-field-line bg-field p-1.5 pl-4 focus-within:border-accent">
        <Search aria-hidden className="size-5 shrink-0 text-muted" />
        <input
          id="domain-input"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (status !== "idle") setStatus("idle");
          }}
          placeholder={domain.placeholder}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={status === "invalid"}
          aria-describedby="domain-feedback"
          className="min-h-11 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-ink transition duration-150 hover:bg-white/90 disabled:opacity-60"
        >
          {domain.button}
        </button>
      </div>

      <div
        id="domain-feedback"
        aria-live="polite"
        aria-busy={status === "loading"}
        className="mt-3"
      >
        {status === "invalid" && (
          <p className="text-sm text-promo">{domain.invalid}</p>
        )}

        {status === "loading" && (
          <p className="text-sm text-muted">{domain.loading}</p>
        )}

        {status === "result" && (
          <div className="rounded-2xl border border-line bg-surface px-4">
            <p className="pt-3 text-xs text-muted">{domain.resultLabel}</p>
            <ul className="divide-y divide-line">
              {results.map((result) => (
                <li
                  key={result.domain}
                  className="flex min-h-11 flex-wrap items-center justify-between gap-2 py-2 text-sm"
                >
                  <span className="font-medium">{result.domain}</span>
                  <span className="flex items-center gap-3">
                    <span className="text-muted">{result.price}</span>
                    <span
                      className={`font-semibold ${
                        result.available ? "text-[#4ADE80]" : "text-[#F87171]"
                      }`}
                    >
                      {result.available ? "Tersedia" : "Tidak tersedia"}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </form>
  );
}
