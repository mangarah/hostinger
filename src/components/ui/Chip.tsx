import type { ReactNode } from "react";

export function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-11 rounded-full border px-4 text-sm font-medium transition duration-150 ${
        active
          ? "border-accent bg-accent text-ink"
          : "border-line text-fg hover:bg-white/5"
      }`}
    >
      {children}
    </button>
  );
}
