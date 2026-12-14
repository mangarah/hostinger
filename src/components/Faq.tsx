import { faq } from "@/data/content";
import { Accordion } from "./ui/Accordion";

export function Faq() {
  return (
    <section id="faq" className="light-section bg-light py-14 text-dark lg:py-20">
      <div className="mx-auto max-w-[900px] px-5">
        <h2 className="text-3xl font-medium sm:text-4xl">{faq.heading}</h2>
        <p className="mt-3 text-dark-muted">{faq.text}</p>

        <div className="mt-8">
          <Accordion
            tone="light"
            items={faq.items.map((item) => ({
              id: item.id,
              title: item.q,
              content: <p className="text-dark-muted">{item.a}</p>,
            }))}
          />
        </div>
      </div>
    </section>
  );
}
