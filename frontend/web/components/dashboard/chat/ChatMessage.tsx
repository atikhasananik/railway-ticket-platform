"use client"

import { motion } from "motion/react"

import { BrandMark } from "@/components/shared/BrandMark"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { ChatMessage as ChatMessageType } from "@/lib/chat/types"
import { getInitials } from "@/lib/initials"
import { duration, easing } from "@/lib/motion/tokens"
import { usePrefersReducedMotion } from "@/lib/motion/use-prefers-reduced-motion"
import { cn } from "@/lib/utils"

type ChatMessageProps = {
  message: ChatMessageType
  userName: string
}

/** One conversation turn: assistant on the left, the passenger on the right. */
export function ChatMessage({ message, userName }: ChatMessageProps) {
  const reduce = usePrefersReducedMotion()
  const isAssistant = message.role === "assistant"

  return (
    <motion.li
      data-motion=""
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      transition={
        reduce
          ? { duration: 0.15, ease: "easeOut" }
          : { duration: duration.base, ease: easing.standard }
      }
      className={cn(
        "flex items-start gap-2.5",
        isAssistant ? "justify-start" : "flex-row-reverse"
      )}
    >
      {isAssistant ? (
        <BrandMark size="sm" className="mt-0.5" />
      ) : (
        <Avatar size="sm" className="mt-0.5">
          <AvatarFallback>{getInitials(userName, null)}</AvatarFallback>
        </Avatar>
      )}

      <div className="flex max-w-[85%] flex-col gap-1">
        <span className="sr-only">
          {isAssistant ? "Railway assistant" : "You"}
        </span>
        <p
          className={cn(
            "rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap",
            isAssistant
              ? "rounded-bl-md bg-card ring-1 ring-border"
              : "rounded-br-md bg-primary text-primary-foreground"
          )}
        >
          {message.content}
        </p>
      </div>
    </motion.li>
  )
}
