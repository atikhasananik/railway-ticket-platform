import { Reveal } from "@/components/animations/Reveal"

import { FaqAccordion } from "./FaqAccordion"

export function FaqSection() {
  return (
    <section id="faq" className="border-t border-border bg-surface py-section">
      <div className="mx-auto flex max-w-3xl flex-col gap-gutter-xl px-gutter-md md:px-gutter-2xl">
        <Reveal>
          <h2 className="font-headline text-headline-md text-on-surface">
            Frequently asked questions
          </h2>
        </Reveal>

        <FaqAccordion />
      </div>
    </section>
  )
}
