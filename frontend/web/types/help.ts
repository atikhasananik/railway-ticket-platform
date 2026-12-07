import type { LucideIcon } from "lucide-react"

export type HelpTopic = {
  /** Stable key used for filtering and anchor ids. */
  id: string
  title: string
  description: string
  icon: LucideIcon
}

export type HelpFaq = {
  id: string
  topicId: string
  question: string
  answer: string
}
