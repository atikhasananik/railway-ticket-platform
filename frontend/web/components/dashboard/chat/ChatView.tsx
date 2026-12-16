"use client"

import { RotateCcw } from "lucide-react"
import { useCallback, useRef } from "react"

import {
  ChatComposer,
  type ChatComposerHandle,
} from "@/components/dashboard/chat/ChatComposer"
import { ChatThread } from "@/components/dashboard/chat/ChatThread"
import { BrandMark } from "@/components/shared/BrandMark"
import { Button } from "@/components/ui/button"
import { useChat } from "@/hooks/use-chat"

type ChatViewProps = {
  userName: string
}

/**
 * Full-page assistant conversation. Edge-to-edge inside the dashboard content
 * area: the log scrolls, the header and composer stay fixed, and replies stream
 * from the backend as the model writes them.
 */
export function ChatView({ userName }: ChatViewProps) {
  const { messages, isStreaming, error, sendMessage, stop, clearMessages } =
    useChat()
  const composerRef = useRef<ChatComposerHandle>(null)
  const isEmpty = messages.length === 0

  const selectSuggestion = useCallback((text: string) => {
    composerRef.current?.fillDraft(text)
  }, [])

  return (
    <section className="-mx-4 -my-6 flex h-[calc(100dvh_-_8rem_-_env(safe-area-inset-bottom))] flex-col overflow-hidden bg-background sm:-mx-6 sm:-my-8 md:h-[calc(100dvh-4rem)]">
      <header className="bg-background">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark size="sm" className="shrink-0" />
            <div className="min-w-0">
              <h1 className="truncate font-headline text-xl">
                Railway assistant
              </h1>
              <p className="truncate font-label text-label-sm text-muted-foreground">
                Fares, schedules and bookings
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Clear conversation"
            title="Clear conversation"
            disabled={isEmpty}
            onClick={clearMessages}
            className="shrink-0"
          >
            <RotateCcw aria-hidden="true" />
          </Button>
        </div>
      </header>

      <ChatThread
        userName={userName}
        messages={messages}
        isStreaming={isStreaming}
        onSelectSuggestion={selectSuggestion}
      />

      {error ? (
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
          <p
            role="alert"
            className="rounded-xl border border-danger-surface bg-danger-surface/50 px-3 py-2 font-label text-label-sm text-on-danger-surface"
          >
            {error}
          </p>
        </div>
      ) : null}

      <ChatComposer
        ref={composerRef}
        isStreaming={isStreaming}
        onSend={sendMessage}
        onStop={stop}
      />
    </section>
  )
}
