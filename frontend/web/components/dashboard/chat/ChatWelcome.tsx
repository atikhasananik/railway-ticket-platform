import { ArrowUpRight } from "lucide-react"

import { CHAT_INTRO_BODY, CHAT_SUGGESTIONS } from "@/config/chat"

type ChatWelcomeProps = {
  userName: string
  onSelectSuggestion: (text: string) => void
}

function firstName(name: string) {
  const trimmed = name.trim()
  return trimmed ? trimmed.split(/\s+/)[0] : "there"
}

/**
 * Empty-state copy and the three ticket-stub starters. Choosing one fills the
 * composer; it never sends a turn on its own.
 */
export function ChatWelcome({
  userName,
  onSelectSuggestion,
}: ChatWelcomeProps) {
  return (
    <div className="mx-auto w-full max-w-xl">
      <h2 className="font-headline text-2xl text-balance text-foreground sm:text-3xl">
        Hi {firstName(userName)}. How can I help?
      </h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        {CHAT_INTRO_BODY}
      </p>

      <ul className="mt-8 grid gap-2">
        {CHAT_SUGGESTIONS.map((suggestion) => (
          <li key={suggestion}>
            <button
              type="button"
              onClick={() => onSelectSuggestion(suggestion)}
              className="group flex w-full items-center justify-between gap-3 border-b border-dashed border-border px-3 py-3 text-left font-label text-label-md text-foreground transition-colors duration-150 hover:border-primary/40 hover:bg-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <span>{suggestion}</span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 shrink-0 text-muted-foreground transition-colors duration-150 group-hover:text-primary"
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
