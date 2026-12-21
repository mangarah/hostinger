import type { ReactNode } from "react";

const styles = {
  primary:
    "bg-[linear-gradient(135deg,#8B5CF6,#673DE6)] text-white hover:brightness-105",
  white: "bg-white text-ink hover:bg-white/90",
  ghost: "border border-line text-fg hover:bg-white/5",
} as const;

type Props = {
  children: ReactNode;
  href?: string;
  variant?: keyof typeof styles;
  className?: string;
  type?: "button" | "submit";
};

export function Button({
  children,
  href,
  variant = "primary",
  className = "",
  type = "button",
}: Props) {
  const cls = `inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl px-5 text-sm font-semibold transition duration-150 ${styles[variant]} ${className}`;

  if (href) {
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={cls}>
      {children}
    </button>
  );
}
