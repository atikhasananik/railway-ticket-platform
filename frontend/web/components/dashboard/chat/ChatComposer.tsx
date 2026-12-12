"use client"

import { Send, Square } from "lucide-react"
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
  isStreaming: boolean
  onSend: (content: string) => void
  onStop: () => void
  ref?: Ref<ChatComposerHandle>
}

/**
 * Multi-line composer: Enter sends, Shift + Enter adds a line. While a reply
 * streams the send control becomes a stop button and Enter only adds lines.
 */
export function ChatComposer({
  isStreaming,
  onSend,
  onStop,
  ref,
}: ChatComposerProps) {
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
    if (isStreaming) return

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
    if (isStreaming) return
    if (event.key !== "Enter" || event.shiftKey) return
    if (event.nativeEvent.isComposing) return

    event.preventDefault()
    event.currentTarget.form?.requestSubmit()
  }

  const canSend = draft.trim().length > 0

  return (
    <div className="bg-background">
      <div className="mx-auto w-full max-w-3xl px-4 pt-2 pb-4 sm:px-6 sm:pb-5">
        <form onSubmit={handleSubmit} className="w-full">
          <div className="flex items-end gap-2 rounded-2xl border border-border bg-card p-1.5 pl-3.5 shadow-sm transition-[border-color,box-shadow] duration-200 focus-within:border-primary/40 focus-within:shadow-md focus-within:ring-4 focus-within:ring-primary/10">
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
              className="max-h-40 min-h-10 flex-1 resize-none overflow-y-auto border-0 bg-transparent px-0 py-2 text-[0.95rem] leading-6 shadow-none focus-visible:border-0 focus-visible:ring-0"
            />

            {isStreaming ? (
              <Button
                type="button"
                size="icon"
                aria-label="Stop response"
                title="Stop response"
                onClick={onStop}
                className="size-10 shrink-0 rounded-full shadow-sm"
              >
                <Square aria-hidden="true" className="fill-current" />
              </Button>
            ) : (
              <Button
                type="submit"
                size="icon"
                aria-label="Send message"
                disabled={!canSend}
                className="size-10 shrink-0 rounded-full shadow-sm transition-colors disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
              >
                <Send aria-hidden="true" />
              </Button>
            )}
          </div>
        </form>

        <div className="mt-2 flex items-center justify-between gap-3 px-1">
          <p
            id="chat-composer-hint"
            className="font-label text-[11px] text-muted-foreground"
          >
            {isStreaming ? (
              "Assistant is replying…"
            ) : (
              <>
                Enter sends.{" "}
                <kbd className="rounded border border-border bg-surface-subtle px-1 py-0.5 font-mono text-[10px] text-foreground">
                  Shift + Enter
                </kbd>{" "}
                adds a new line.
              </>
            )}
          </p>
          {draft.length > 0 ? (
            <span
              aria-hidden="true"
              className="font-mono text-[10px] text-muted-foreground tabular-nums"
            >
              {draft.length}/{CHAT_MAX_LENGTH}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  )
}
