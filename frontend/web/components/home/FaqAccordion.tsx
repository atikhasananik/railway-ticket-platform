"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { faqs } from "@/config/home"

/**
 * FAQ list rendered through the shadcn-style accordion primitives. Multiple
 * items may stay open at once, matching the native `<details>` behaviour this
 * replaces; panels stay mounted in the DOM so the no-JS stylesheet can reveal
 * every answer.
 */
export function FaqAccordion() {
  return (
    <Accordion
      type="multiple"
      className="divide-y divide-border rounded-lg border border-border bg-surface"
    >
      {faqs.map(({ question, answer }, index) => (
        <AccordionItem
          key={question}
          value={`faq-item-${index}`}
          className="p-gutter-xl"
        >
          <AccordionTrigger value={`faq-item-${index}`}>
            {question}
          </AccordionTrigger>
          <AccordionContent value={`faq-item-${index}`}>
            {answer}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
