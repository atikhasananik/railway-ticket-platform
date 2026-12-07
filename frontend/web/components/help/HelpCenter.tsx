"use client"

import { useMemo, useState } from "react"
import { Mail, Search, X } from "lucide-react"
import { motion } from "motion/react"

import { usePrefersReducedMotion } from "@/lib/motion/use-prefers-reduced-motion"
import { Reveal } from "@/components/animations/Reveal"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { helpFaqs, helpTopics, supportEmail } from "@/config/help"
import { duration, easing } from "@/lib/motion/tokens"
import { cn } from "@/lib/utils"

/**
 * P-21 help centre. The search field and topic cards filter the same FAQ list
 * in the browser; nothing here calls the backend, and answers never state a
 * policy value that has not been approved.
 */
export function HelpCenter() {
  const [query, setQuery] = useState("")
  const [topicId, setTopicId] = useState<string | null>(null)
  const reduce = usePrefersReducedMotion()

  const term = query.trim().toLowerCase()
  const activeTopic = helpTopics.find((topic) => topic.id === topicId)

  const topics = useMemo(() => {
    if (!term) return helpTopics
    return helpTopics.filter((topic) =>
      `${topic.title} ${topic.description}`.toLowerCase().includes(term)
    )
  }, [term])

  const faqs = useMemo(() => {
    return helpFaqs.filter((faq) => {
      if (topicId && faq.topicId !== topicId) return false
      if (!term) return true
      return `${faq.question} ${faq.answer}`.toLowerCase().includes(term)
    })
  }, [term, topicId])

  const filtered = term.length > 0 || topicId !== null
  const accordionKey = `${topicId ?? "all"}:${term}`

  function clearFilters() {
    setQuery("")
    setTopicId(null)
  }

  return (
    <>
      <section className="border-b border-border bg-navy text-on-navy">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-xl px-gutter-md py-section-lg md:px-gutter-2xl">
          <Reveal className="flex max-w-2xl flex-col gap-gutter-sm" y={16}>
            <h1 className="font-headline text-display-lg-mobile text-on-navy md:text-display-lg">
              How can we help?
            </h1>
            <p className="font-body text-body-md text-on-navy/80">
              Answers about booking, payment, tickets, and refunds. Start with a
              question, or browse a topic below.
            </p>
          </Reveal>

          <Reveal delay={0.08} className="relative w-full max-w-2xl" y={12}>
            <label htmlFor="help-search" className="sr-only">
              Search help
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="help-search"
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search help — try “refund” or “ticket”"
              className="h-12 rounded-lg border-transparent bg-surface pr-11 pl-11 font-body text-body-md text-foreground shadow-md placeholder:text-muted-foreground focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-amber"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-subtle hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </Reveal>
        </div>
      </section>

      <section
        aria-labelledby="help-topics-heading"
        className="mx-auto flex w-full max-w-7xl flex-col gap-gutter-xl px-gutter-md py-section md:px-gutter-2xl"
      >
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <Reveal className="flex flex-col gap-1" y={16}>
            <h2
              id="help-topics-heading"
              className="font-headline text-headline-md text-foreground"
            >
              Browse by topic
            </h2>
            <p className="font-body text-body-md text-muted-foreground">
              Choose a topic to narrow the answers below.
            </p>
          </Reveal>
          {filtered ? (
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              className="h-9 gap-2 rounded-md px-3"
            >
              <X className="size-4" aria-hidden="true" />
              Clear filters
            </Button>
          ) : null}
        </div>

        {topics.length > 0 ? (
          <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-5">
            {topics.map(({ id, title, description, icon: Icon }, index) => {
              const active = topicId === id
              const count = helpFaqs.filter((faq) => faq.topicId === id).length

              return (
                <motion.button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTopicId(active ? null : id)}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduce ? 0.15 : 0.32,
                    ease: reduce ? "easeOut" : easing.settle,
                    delay: reduce ? 0 : Math.min(index * 0.04, 0.2),
                  }}
                  whileHover={
                    reduce
                      ? undefined
                      : {
                          y: -2,
                          transition: {
                            duration: duration.instant,
                            ease: easing.standard,
                          },
                        }
                  }
                  whileTap={reduce ? undefined : { scale: 0.99 }}
                  className={cn(
                    "flex h-full flex-col items-start gap-gutter-sm rounded-xl border bg-card p-gutter-xl text-left transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none",
                    active
                      ? "border-primary ring-1 ring-primary"
                      : "border-border hover:border-primary/60"
                  )}
                >
                  <span className="flex size-10 items-center justify-center rounded-lg bg-success-surface text-on-success-surface">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-title text-title-md text-foreground">
                    {title}
                  </span>
                  <span className="font-label text-label-md text-muted-foreground">
                    {description}
                  </span>
                  <span className="mt-auto pt-gutter-sm font-label text-label-sm text-primary tabular-nums">
                    {count} {count === 1 ? "answer" : "answers"}
                  </span>
                </motion.button>
              )
            })}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-border bg-surface px-6 py-8 font-body text-body-md text-muted-foreground">
            No topics match “{query.trim()}”. Clear the search to see every
            topic.
          </p>
        )}
      </section>

      <section
        aria-labelledby="help-faq-heading"
        className="border-t border-border bg-surface py-section"
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-gutter-lg px-gutter-md md:px-gutter-2xl">
          <Reveal className="flex flex-col gap-1" y={16}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="help-faq-heading"
                className="font-headline text-headline-md text-foreground"
              >
                {activeTopic ? activeTopic.title : "Common questions"}
              </h2>
              <span className="font-label text-label-sm text-muted-foreground tabular-nums">
                {faqs.length} {faqs.length === 1 ? "answer" : "answers"}
              </span>
            </div>
            {term ? (
              <p className="font-label text-label-md text-muted-foreground">
                Matching “{query.trim()}”
              </p>
            ) : null}
          </Reveal>

          <motion.div
            key={accordionKey}
            data-motion=""
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduce ? 0.15 : 0.28,
              ease: reduce ? "easeOut" : easing.settle,
            }}
          >
            {faqs.length > 0 ? (
              <Accordion
                key={accordionKey}
                type="single"
                collapsible
                defaultValue={[faqs[0].id]}
                className="rounded-xl border border-border bg-card"
              >
                {faqs.map((faq) => (
                  <AccordionItem
                    key={faq.id}
                    value={faq.id}
                    className="px-gutter-xl py-0"
                  >
                    <AccordionTrigger value={faq.id} className="py-gutter-lg">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent value={faq.id} className="pb-gutter-lg">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="flex flex-col items-start gap-gutter-md rounded-xl border border-dashed border-border bg-background px-6 py-10">
                <h3 className="font-title text-title-md text-foreground">
                  No answers match “{query.trim() || activeTopic?.title}”
                </h3>
                <p className="max-w-md font-body text-body-md text-muted-foreground">
                  Try a shorter word, choose another topic, or clear the filters
                  to see every answer.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={clearFilters}
                  className="h-10 rounded-md px-4"
                >
                  Clear filters
                </Button>
              </div>
            )}
          </motion.div>

          <p className="font-label text-label-sm text-muted-foreground">
            Where a booking policy is still open, the exact rule for your fare
            is shown before you confirm.
          </p>
        </div>
      </section>

      <section className="bg-background py-section">
        <Reveal className="mx-auto w-full max-w-7xl px-gutter-md md:px-gutter-2xl">
          <Card className="gap-gutter-xl rounded-xl border-0 bg-navy p-gutter-xl text-on-navy ring-0 sm:flex-row sm:items-center sm:justify-between sm:p-gutter-2xl">
            <div className="flex max-w-xl flex-col gap-1">
              <h2 className="font-headline text-headline-sm text-on-navy">
                Still need help?
              </h2>
              <p className="font-body text-body-md text-on-navy/80">
                Email us with your booking reference and the address used at
                purchase. The support channel is provisional while the service
                is in development.
              </p>
            </div>
            <Button
              render={<a href={`mailto:${supportEmail}`} />}
              nativeButton={false}
              className="h-11 shrink-0 gap-2 rounded-md bg-surface px-5 font-label text-label-lg text-navy hover:bg-surface/90"
            >
              <Mail className="size-4" aria-hidden="true" />
              Contact support
            </Button>
          </Card>
        </Reveal>
      </section>
    </>
  )
}
