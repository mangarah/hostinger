import type { ReactNode } from "react";
import { Check, Globe2, QrCode, Server, ShieldCheck } from "lucide-react";

const highlights = [
  {
    icon: Server,
    title: "Panel VPS terpusat",
    text: "Pantau status, spesifikasi, dan akses server dari satu tempat.",
  },
  {
    icon: QrCode,
    title: "Pembayaran QRIS",
    text: "Pesan paket, scan QRIS, lalu konfirmasi pembayaran Anda.",
  },
  {
    icon: ShieldCheck,
    title: "Akun pribadi",
    text: "Setiap akun hanya melihat server dan tagihan miliknya sendiri.",
  },
];

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-bg text-fg lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      {/* Panel merek — desktop */}
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-[#050709] p-10 lg:flex xl:p-14">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "radial-gradient(ellipse 80% 70% at 30% 40%, black 20%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 80% 70% at 30% 40%, black 20%, transparent 75%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-32 -top-32 size-[460px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(139,92,246,.26), rgba(103,61,230,.12) 45%, transparent 70%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 right-[-10%] size-[520px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(103,61,230,.20), transparent 65%)",
          }}
        />

        <a
          href="/"
          className="relative inline-flex w-fit items-center gap-3 rounded-xl"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/hostinger-logo.svg"
            alt=""
            width={36}
            height={36}
            className="size-9 rounded-[10px]"
          />
          <span className="text-lg font-semibold tracking-tight">Hostinger</span>
        </a>

        <div className="relative max-w-lg">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white/80">
            <Globe2 aria-hidden className="size-3.5 text-[#A78BFA]" />
            Panel hosting terpadu
          </p>
          <h2 className="mt-6 text-4xl font-semibold leading-[1.12] tracking-tight xl:text-5xl">
            Infrastruktur Anda,
            <br />
            <span className="bg-gradient-to-r from-[#A78BFA] to-[#8B5CF6] bg-clip-text text-transparent">
              dalam satu panel.
            </span>
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/65">
            Kelola server VPS, pantau pesanan, dan selesaikan pembayaran dengan
            alur yang jelas — semuanya dari satu akun Hostinger.
          </p>

          <ul className="mt-9 space-y-4">
            {highlights.map((item) => (
              <li key={item.title} className="flex gap-3.5">
                <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-[#A78BFA]">
                  <item.icon aria-hidden className="size-4" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-fg">
                    {item.title}
                  </span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-white/55">
                    {item.text}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-2 text-xs text-white/45">
          <Check aria-hidden className="size-3.5 text-[#4ADE80]" />
          Layanan hosting untuk kebutuhan digital Anda
        </div>
      </section>

      {/* Form */}
      <section className="relative flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-64 lg:hidden"
          style={{
            background:
              "radial-gradient(60% 100% at 50% 0%, rgba(103,61,230,.20), transparent 70%)",
          }}
        />
        <div className="relative w-full max-w-[420px]">
          <a
            href="/"
            className="mb-6 inline-flex items-center gap-2.5 rounded-xl lg:hidden"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/hostinger-logo.svg"
              alt=""
              width={32}
              height={32}
              className="size-8 rounded-[9px]"
            />
            <span className="text-lg font-semibold tracking-tight">
              Hostinger
            </span>
          </a>

          <div className="rounded-3xl border border-line bg-surface p-6 shadow-[0_24px_80px_-32px_rgba(103,61,230,0.45)] sm:p-8">
            <h1 className="text-[26px] font-semibold leading-tight tracking-tight">
              {title}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {description}
            </p>
            {children}
          </div>

          <p className="mt-5 text-center text-xs text-muted">
            <a
              href="/"
              className="inline-flex min-h-8 items-center gap-1 rounded-lg px-2 underline-offset-4 hover:text-fg hover:underline"
            >
              ← Kembali ke beranda
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}
