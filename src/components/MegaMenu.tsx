import type { NavGroup } from "@/data/content";

export function MegaMenu({ group }: { group: NavGroup }) {
  return (
    <div
      id={`menu-${group.id}`}
      className="absolute inset-x-0 top-full border-b border-line bg-surface"
    >
      <div className="mx-auto grid max-w-[1200px] gap-1 px-5 py-6 sm:grid-cols-2">
        {group.items.map((item) => (
          <a
            key={item.title}
            href="#"
            className="flex min-h-11 flex-col justify-center rounded-xl px-3 py-2 hover:bg-white/5"
          >
            <span className="flex items-center gap-2 text-sm font-medium">
              {item.title}
              {item.badge && (
                <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-white">
                  {item.badge}
                </span>
              )}
            </span>
            <span className="text-sm text-muted">{item.desc}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
