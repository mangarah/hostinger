import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg px-5 text-fg">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(50% 60% at 50% 0%, rgba(103,61,230,.22), transparent 70%)",
        }}
      />
      <div className="relative w-full max-w-md rounded-3xl border border-line bg-surface p-8 text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#A78BFA]">
          404
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Tautan yang Anda buka tidak tersedia atau sudah dipindahkan.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-xl border border-field-line bg-field px-4 text-sm font-semibold text-fg transition hover:border-accent"
          >
            Ke beranda
          </Link>
          <Link
            href="/vps"
            className="inline-flex h-11 items-center rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#673DE6] px-4 text-sm font-semibold text-white transition hover:brightness-105"
          >
            Buka panel
          </Link>
        </div>
      </div>
    </main>
  );
}
