"use client"

import { RotateCcw } from "lucide-react"
import { useCallback, useRef } from "react"

import {
  ChatComposer,
  type ChatComposerHandle,
} from "@/components/dashboard/chat/ChatComposer"
import { ChatThread } from "@/components/dashboard/chat/ChatThread"
import { BrandMark } from "@/components/shared/BrandMark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useChat } from "@/hooks/use-chat"

type ChatViewProps = {
  userName: string
}

/**
 * Full-page assistant conversation. Edge-to-edge inside the dashboard content
 * area: the log scrolls, the header and composer stay fixed. Everything is
 * local until the assistant API is wired up.
 */
export function ChatView({ userName }: ChatViewProps) {
  const { messages, sendMessage, clearMessages } = useChat()
  const composerRef = useRef<ChatComposerHandle>(null)
  const isEmpty = messages.length === 0

  const selectSuggestion = useCallback((text: string) => {
    composerRef.current?.fillDraft(text)
  }, [])

  return (
    <section className="-mx-4 -my-6 flex h-[calc(100dvh-4rem)] flex-col overflow-hidden bg-background sm:-mx-6 sm:-my-8">
      <header className="bg-background">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <BrandMark size="sm" className="shrink-0" />
            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                <h1 className="truncate font-headline text-xl">
                  Railway assistant
                </h1>
                <Badge
                  variant="outline"
                  title="Replies will appear once the assistant API is connected."
                  className="shrink-0 border-border bg-surface font-label text-label-sm text-muted-foreground"
                >
                  Preview
                </Badge>
              </div>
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
        onSelectSuggestion={selectSuggestion}
      />

      <ChatComposer ref={composerRef} onSend={sendMessage} />
    </section>
  )
}
