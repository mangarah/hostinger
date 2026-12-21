import { Briefcase, Camera, Play } from "lucide-react";
import { brand, footer } from "@/data/content";

const socialIcons = {
  instagram: Camera,
  youtube: Play,
  linkedin: Briefcase,
};

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-[1200px] px-5 py-14">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {footer.groups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-sm font-semibold">{group.title}</h2>
              <ul className="mt-2 space-y-0.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="inline-flex min-h-11 items-center text-sm text-muted hover:text-fg"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-6 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-lg font-semibold">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/hostinger-logo.svg"
                alt=""
                width={28}
                height={28}
                className="size-7"
              />
              {brand.name}
            </p>
            <p className="mt-1 text-sm text-muted">{footer.payments}</p>
          </div>
          <ul className="flex gap-2">
            {footer.socials.map((social) => {
              const Icon = socialIcons[social.icon];
              return (
                <li key={social.label}>
                  <a
                    href="#"
                    aria-label={social.label}
                    className="inline-flex size-11 items-center justify-center rounded-full border border-line text-muted hover:text-fg"
                  >
                    <Icon aria-hidden className="size-5" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-6 space-y-1 text-xs text-muted">
          <p>{footer.legal}</p>
          <p>{footer.disclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
