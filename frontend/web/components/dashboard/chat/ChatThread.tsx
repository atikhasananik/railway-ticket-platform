"use client"

import { useEffect, useRef } from "react"

import { ChatMessage } from "@/components/dashboard/chat/ChatMessage"
import { ChatWelcome } from "@/components/dashboard/chat/ChatWelcome"
import type { ChatMessage as ChatMessageType } from "@/lib/chat/types"
import { usePrefersReducedMotion } from "@/lib/motion/use-prefers-reduced-motion"

type ChatThreadProps = {
  userName: string
  messages: ChatMessageType[]
  isStreaming: boolean
  onSelectSuggestion: (text: string) => void
}

/**
 * Scrolling conversation log. New turns settle at the bottom; while a reply
 * streams the jump is instant, otherwise reduced motion is respected.
 */
export function ChatThread({
  userName,
  messages,
  isStreaming,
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
      behavior: isStreaming || reduce ? "auto" : "smooth",
    })
  }, [messages, isStreaming, reduce])

  return (
    <div
      ref={containerRef}
      role="log"
      aria-live="polite"
      aria-busy={isStreaming}
      aria-label="Conversation"
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
    >
      {messages.length === 0 ? (
        <div className="flex min-h-full items-center justify-center px-4 py-10 sm:px-6">
          <ChatWelcome
            userName={userName}
            onSelectSuggestion={onSelectSuggestion}
          />
        </div>
      ) : (
        <ol className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6 sm:px-6 sm:py-8">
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
