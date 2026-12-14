import { gallery } from "@/data/content";
import { Card } from "./ui/Card";

export function CustomerGallery() {
  return (
    <section className="mx-auto max-w-[1200px] px-5 py-14 lg:py-20">
      <h2 className="text-3xl font-medium sm:text-4xl">{gallery.heading}</h2>
      <p className="mt-3 max-w-xl text-muted">{gallery.text}</p>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {gallery.items.map((item) => (
          <li key={item.project}>
            <Card className="overflow-hidden">
              <div
                aria-hidden
                className={`flex h-36 items-center justify-center bg-gradient-to-br ${item.gradient}`}
              >
                <span className="text-3xl font-semibold text-white/90">
                  {item.initials}
                </span>
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold">{item.project}</p>
                <p className="text-sm text-muted">{item.name}</p>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
