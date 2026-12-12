"use client"

import { useCallback, useState } from "react"

import type { ChatMessage } from "@/lib/chat/types"

/** Secure-context-safe id; LAN dev over plain HTTP has no `randomUUID`. */
function newMessageId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }

  return `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * Client-only conversation state for the assistant preview. No request is made
 * until the chat API exists, so a message is just the passenger's own turn.
 */
export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])

  const sendMessage = useCallback((content: string) => {
    const trimmed = content.trim()
    if (!trimmed) return

    setMessages((current) => [
      ...current,
      { id: newMessageId(), role: "user", content: trimmed },
    ])

    // TODO: POST to the assistant API and append the assistant reply here.
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([])
  }, [])

  return { messages, sendMessage, clearMessages }
}
