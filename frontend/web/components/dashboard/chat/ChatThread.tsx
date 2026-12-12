"use client"

import { useEffect, useRef } from "react"

import { ChatMessage } from "@/components/dashboard/chat/ChatMessage"
import { ChatWelcome } from "@/components/dashboard/chat/ChatWelcome"
import type { ChatMessage as ChatMessageType } from "@/lib/chat/types"
import { usePrefersReducedMotion } from "@/lib/motion/use-prefers-reduced-motion"

type ChatThreadProps = {
  userName: string
  messages: ChatMessageType[]
  onSelectSuggestion: (text: string) => void
}

/**
 * Scrolling conversation log. New turns settle at the bottom; with reduced
 * motion the jump is instant instead of smooth.
 */
export function ChatThread({
  userName,
  messages,
  onSelectSuggestion,
}: ChatThreadProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const reduce = usePrefersReducedMotion()

  useEffect(() => {
    const container = containerRef.current
    if (!container || messages.length === 0) return

    // Scroll the log itself; `scrollIntoView` would also move the page shell.
    container.scrollTo({
      top: container.scrollHeight,
      behavior: reduce ? "auto" : "smooth",
    })
  }, [messages, reduce])

  return (
    <div
      ref={containerRef}
      role="log"
      aria-live="polite"
      aria-label="Conversation"
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-surface-subtle/30"
    >
      {messages.length === 0 ? (
        <div className="flex min-h-full items-center justify-center px-4 py-10 sm:px-6">
          <ChatWelcome
            userName={userName}
            onSelectSuggestion={onSelectSuggestion}
          />
        </div>
      ) : (
        <ol className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-6 sm:px-6">
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              userName={userName}
            />
          ))}
        </ol>
      )}
    </div>
  )
}
