"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { CHAT_HISTORY_LIMIT } from "@/config/chat"
import { streamChatReply } from "@/lib/chat/api"
import type { ChatMessage } from "@/lib/chat/types"

/** Secure-context-safe id; LAN dev over plain HTTP has no `randomUUID`. */
function newMessageId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }

  return `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function appendToMessage(
  messages: ChatMessage[],
  id: string,
  text: string
): ChatMessage[] {
  return messages.map((message) =>
    message.id === id
      ? { ...message, content: message.content + text }
      : message
  )
}

/** Drops a reply bubble that never received any text. */
function dropEmptyReply(messages: ChatMessage[], id: string) {
  return messages.filter(
    (message) => message.id !== id || message.content.length > 0
  )
}

/**
 * The in-page assistant conversation. The browser owns the history and sends
 * the last few turns with each request; nothing is stored on the server, so a
 * reload starts a fresh thread.
 */
export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Mirrors `messages` so a request can read the committed history without
  // waiting for a re-render.
  const messagesRef = useRef<ChatMessage[]>([])
  const controllerRef = useRef<AbortController | null>(null)

  const commit = useCallback(
    (update: (current: ChatMessage[]) => ChatMessage[]) => {
      messagesRef.current = update(messagesRef.current)
      setMessages(messagesRef.current)
    },
    []
  )

  /** Stops the open stream and keeps whatever already arrived. */
  const stop = useCallback(() => {
    controllerRef.current?.abort()
    controllerRef.current = null
    setIsStreaming(false)
  }, [])

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim()
      // One reply at a time; the composer hides send while streaming anyway.
      if (!trimmed || controllerRef.current) return

      const userMessage: ChatMessage = {
        id: newMessageId(),
        role: "user",
        content: trimmed,
      }
      const replyId = newMessageId()

      const history = [...messagesRef.current, userMessage]
        .slice(-CHAT_HISTORY_LIMIT)
        .map(({ role, content: text }) => ({ role, content: text }))

      commit((current) => [
        ...current,
        userMessage,
        { id: replyId, role: "assistant", content: "" },
      ])
      setError(null)
      setIsStreaming(true)

      const controller = new AbortController()
      controllerRef.current = controller

      try {
        let received = false

        for await (const event of streamChatReply(history, controller.signal)) {
          if (event.type === "delta") {
            received = true
            commit((current) => appendToMessage(current, replyId, event.text))
          } else if (event.type === "error") {
            throw new Error(event.message)
          } else {
            break
          }
        }

        // A completed stream with no text would leave the typing bubble up.
        if (!received) {
          commit((current) => dropEmptyReply(current, replyId))
          setError("The assistant didn't send a reply. Please try again.")
        }
      } catch (cause) {
        // Stopping is a normal outcome: keep partial text, drop an empty bubble.
        commit((current) => dropEmptyReply(current, replyId))

        if (!controller.signal.aborted) {
          setError(
            cause instanceof Error
              ? cause.message
              : "The assistant is unavailable right now. Please try again."
          )
        }
      } finally {
        // A newer request may have taken over; only reset our own state.
        if (controllerRef.current === controller) {
          controllerRef.current = null
          setIsStreaming(false)
        }
      }
    },
    [commit]
  )

  const clearMessages = useCallback(() => {
    controllerRef.current?.abort()
    controllerRef.current = null
    setIsStreaming(false)
    setError(null)
    commit(() => [])
  }, [commit])

  // Leaving the page should not keep a provider request running.
  useEffect(() => () => controllerRef.current?.abort(), [])

  return {
    messages,
    isStreaming,
    error,
    sendMessage,
    stop,
    clearMessages,
  }
}
