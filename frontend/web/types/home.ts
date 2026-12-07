import type { LucideIcon } from "lucide-react"

export type Tone = "success" | "info" | "neutral" | "warning"

export type RouteCard = {
  from: string
  to: string
  fare: string
}

export type IconFeature = {
  icon: LucideIcon
  title: string
  description: string
}

export type ProcessStep = {
  title: string
  description: string
}

export type TravelClass = {
  badge: string
  tone: Tone
  fare: string
  title: string
  description: string
  footnote: string
}

export type Review = {
  quote: string
  initials: string
  name: string
  journey: string
  tone: Tone
}

export type Faq = {
  question: string
  answer: string
}

export type InfoCard = {
  title: string
  description: string
}

export type FooterColumn = {
  title: string
  links: { label: string; href: string }[]
}
