import {
  CalendarCheck,
  CreditCard,
  QrCode,
  RotateCcw,
  UserRound,
} from "lucide-react"

import type { HelpFaq, HelpTopic } from "@/types/help"

/**
 * Support route placeholder. `DQ-27` (support channel) is still open, so the
 * site reuses the support address already shown in the footer rather than
 * inventing a phone number or a help-desk SLA.
 */
export const supportEmail = "support@railway.gov.bd"

export const helpTopics: HelpTopic[] = [
  {
    id: "booking",
    title: "Booking",
    description: "Searching routes, holding seats, and adding passengers.",
    icon: CalendarCheck,
  },
  {
    id: "payment",
    title: "Payment",
    description: "SSLCommerz checkout, verification, and confirmation.",
    icon: CreditCard,
  },
  {
    id: "ticket",
    title: "Ticket",
    description: "Digital tickets, QR codes, and re-sending to your inbox.",
    icon: QrCode,
  },
  {
    id: "cancellation",
    title: "Cancellation and refund",
    description: "Eligibility, applicable policy, and refund status.",
    icon: RotateCcw,
  },
  {
    id: "account",
    title: "Account",
    description: "Sign-in, profile details, and account security.",
    icon: UserRound,
  },
]

/**
 * Answers never state unapproved policy. Durations, charges, and refund
 * percentages point to the value shown before payment instead.
 */
export const helpFaqs: HelpFaq[] = [
  {
    id: "help-hold",
    topicId: "booking",
    question: "How long are seats held?",
    answer:
      "The hold time for your booking is shown at the review step before you pay. Seats are released automatically when the hold ends, so the countdown on your booking is the source of truth.",
  },
  {
    id: "help-confirmed",
    topicId: "payment",
    question: "When is my booking confirmed?",
    answer:
      "A booking is confirmed only after the payment result is verified on our server. Returning to this site from a browser redirect does not confirm a booking on its own.",
  },
  {
    id: "help-ticket",
    topicId: "ticket",
    question: "Where is my ticket?",
    answer:
      "Your ticket is emailed to the booking contact and is always available in My bookings once payment is confirmed.",
  },
  {
    id: "help-cancel",
    topicId: "cancellation",
    question: "Can I cancel my booking?",
    answer:
      "Eligible bookings can be cancelled from the booking details page. The policy that applies to your fare is shown before you confirm the booking.",
  },
  {
    id: "help-refund",
    topicId: "cancellation",
    question: "How long does a refund take?",
    answer:
      "Refund eligibility and timing follow the fare policy shown before payment. Once a refund is requested, your booking shows the expected timing for that refund.",
  },
  {
    id: "help-someone-else",
    topicId: "booking",
    question: "Can I book for someone else?",
    answer:
      "Yes. Add each traveller in the passenger step. One record is kept per passenger, and the ticket is issued to the booking contact.",
  },
  {
    id: "help-id",
    topicId: "ticket",
    question: "What ID do I need at boarding?",
    answer:
      "Carry a valid photo ID matching the passenger name on the ticket. The accepted ID types are listed before you confirm the booking.",
  },
  {
    id: "help-email",
    topicId: "account",
    question: "How do I change my email?",
    answer:
      "Change your sign-in email from your account profile. If a confirmed booking needs the ticket re-sent to a new address, contact support.",
  },
]
