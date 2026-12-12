"use client"

import { ArrowUp } from "lucide-react"
import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type Ref,
} from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { CHAT_MAX_LENGTH } from "@/config/chat"

const MAX_TEXTAREA_HEIGHT = 160

export type ChatComposerHandle = {
  /** Fills the draft without sending, used by the welcome suggestions. */
  fillDraft: (value: string) => void
}

type ChatComposerProps = {
  onSend: (content: string) => void
  ref?: Ref<ChatComposerHandle>
}

/** Multi-line composer: Enter sends, Shift + Enter adds a line. */
export function ChatComposer({ onSend, ref }: ChatComposerProps) {
  const [draft, setDraft] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const element = textareaRef.current
    if (!element) return

    element.style.height = "auto"
    element.style.height = `${Math.min(element.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`
  }, [draft])

  useImperativeHandle(ref, () => ({
    fillDraft(value: string) {
      setDraft(value)
      textareaRef.current?.focus()
    },
  }))

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const content = draft.trim()
    if (!content) return

    onSend(content)
    setDraft("")

    const element = textareaRef.current
    if (element) {
      element.style.height = "auto"
      element.focus()
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) return
    if (event.nativeEvent.isComposing) return

    event.preventDefault()
    event.currentTarget.form?.requestSubmit()
  }

  const canSend = draft.trim().length > 0

  return (
    <div className="bg-background">
      <div className="mx-auto w-full max-w-3xl px-4 pt-2 pb-4 sm:px-6 sm:pb-5">
        <form onSubmit={handleSubmit} className="flex w-full items-end gap-2">
          <Textarea
            ref={textareaRef}
            rows={1}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={CHAT_MAX_LENGTH}
            aria-label="Message the Railway assistant"
            aria-describedby="chat-composer-hint"
            placeholder="Ask about fares, schedules or bookings…"
            className="max-h-40 min-h-11 flex-1 resize-none overflow-y-auto rounded-xl bg-card py-2.5"
          />

          <Button
            type="submit"
            size="icon"
            aria-label="Send message"
            disabled={!canSend}
            className="size-9 shrink-0 rounded-full"
          >
            <ArrowUp aria-hidden="true" />
          </Button>
        </form>

        <p
          id="chat-composer-hint"
          className="mt-2 px-1 font-label text-[11px] text-muted-foreground"
        >
          Preview. Enter sends.{" "}
          <kbd className="rounded border border-border bg-surface-subtle px-1 py-0.5 font-mono text-[10px] text-foreground">
            Shift + Enter
          </kbd>{" "}
          adds a new line.
        </p>
      </div>
    </div>
  )
}
