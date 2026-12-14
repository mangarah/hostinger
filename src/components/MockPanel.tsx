// Ilustrasi dekoratif CSS (tanpa aset pihak lain / tanpa gambar raster).
export function MockPanel({
  gradient,
  className = "",
}: {
  gradient: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={`relative overflow-hidden rounded-[24px] border border-line bg-gradient-to-br ${gradient} p-5 sm:p-8 ${className}`}
    >
      <div className="rounded-2xl border border-white/20 bg-black/30 p-4 backdrop-blur-sm">
        <div className="mb-3 flex gap-1.5">
          <span className="size-2.5 rounded-full bg-white/40" />
          <span className="size-2.5 rounded-full bg-white/30" />
          <span className="size-2.5 rounded-full bg-white/20" />
        </div>
        <div className="space-y-2">
          <div className="h-3 w-2/3 rounded bg-white/40" />
          <div className="h-3 w-1/2 rounded bg-white/25" />
          <div className="h-3 w-3/4 rounded bg-white/15" />
          <div className="h-3 w-1/3 rounded bg-white/10" />
        </div>
      </div>
      <div className="pointer-events-none absolute -bottom-6 -right-6 size-32 rounded-full bg-white/10 blur-2xl" />
    </div>
  );
}
