import {
  Armchair,
  Calculator,
  ClipboardCheck,
  Lock,
  QrCode,
  Search,
  ShieldCheck,
  Ticket,
  TrainFront,
} from "lucide-react"

import type {
  Faq,
  FooterColumn,
  IconFeature,
  InfoCard,
  ProcessStep,
  Review,
  RouteCard,
  Tone,
  TravelClass,
} from "@/types/home"

export const heroHighlights: IconFeature[] = [
  {
    icon: TrainFront,
    title: "42+ Intercity Routes",
    description: "Dhaka, Chattogram, Sylhet, Rajshahi & Khulna corridors",
  },
  {
    icon: QrCode,
    title: "Server-Verified E-Tickets",
    description:
      "Instant digital ticket & QR issued after payment confirmation",
  },
  {
    icon: Lock,
    title: "Protected SSLCommerz Checkout",
    description: "Cards, bKash, and Nagad with transparent fare breakdown",
  },
]

export const popularRoutes: RouteCard[] = [
  { from: "Dhaka", to: "Chittagong", fare: "From ৳650" },
  { from: "Dhaka", to: "Sylhet", fare: "From ৳520" },
  { from: "Dhaka", to: "Rajshahi", fare: "From ৳580" },
  { from: "Dhaka", to: "Khulna", fare: "From ৳610" },
  { from: "Dhaka", to: "Rangpur", fare: "From ৳640" },
]

export const howItWorks: IconFeature[] = [
  {
    icon: Search,
    title: "Search trains",
    description:
      "Compare intercity schedules, travel classes, and segment fares for your route.",
  },
  {
    icon: Armchair,
    title: "Choose seats",
    description:
      "Pick window or aisle seats by coach for your exact journey segment.",
  },
  {
    icon: ShieldCheck,
    title: "Pay securely",
    description:
      "Complete payment through SSLCommerz and receive your digital ticket after verification.",
  },
]

export const whyBook: IconFeature[] = [
  {
    icon: ClipboardCheck,
    title: "Availability checked at reservation",
    description:
      "Seats are held briefly while you enter passenger details and review your fare.",
  },
  {
    icon: Calculator,
    title: "Server-verified fares",
    description:
      "Every base fare and charge is calculated and confirmed by the server.",
  },
  {
    icon: Lock,
    title: "Secure SSLCommerz payment",
    description:
      "Pay on the SSLCommerz gateway. We never store your card details.",
  },
  {
    icon: Ticket,
    title: "Ticket by email and account",
    description:
      "Access your electronic ticket in My bookings and in your inbox.",
  },
]

export const bookingSteps: ProcessStep[] = [
  {
    title: "Search route",
    description: "Pick origin, destination, date, and passengers.",
  },
  {
    title: "Select seats",
    description: "Choose your coach and seats for your segment.",
  },
  {
    title: "Add passengers",
    description: "Enter names matching boarding photo ID.",
  },
  {
    title: "Verify & travel",
    description: "Pay via SSLCommerz and download your ticket.",
  },
]

export const travelClasses: TravelClass[] = [
  {
    badge: "Overnight & Long Haul",
    tone: "success",
    fare: "From ৳1,800",
    title: "AC Berth",
    description:
      "Private sleeping compartments with climate control, fresh linen, and quiet cabin lighting for overnight intercity routes.",
    footnote: "Available on Subarna & Parabat Express",
  },
  {
    badge: "Most Popular",
    tone: "info",
    fare: "From ৳1,250",
    title: "AC Chair",
    description:
      "Ergonomic reclining seats in air-conditioned coaches with generous legroom, overhead reading lights, and window or aisle choice.",
    footnote: "Dhaka → Chattogram · Coach C & D",
  },
  {
    badge: "Value Comfort",
    tone: "neutral",
    fare: "From ৳855",
    title: "Snigdha",
    description:
      "Air-conditioned cushioned seating ideal for daytime intercity travel, with transparent segment-based fares and instant e-ticketing.",
    footnote: "Available across major corridors",
  },
]

export const travelInfoCards: InfoCard[] = [
  {
    title: "Photo ID at boarding",
    description:
      "Carry a valid photo ID matching the passenger name on your electronic ticket.",
  },
  {
    title: "Segment availability",
    description:
      "Seats are checked specifically between your boarding and destination stations.",
  },
  {
    title: "Configurable hold & refund rules",
    description:
      "Hold durations and cancellation charges follow the active fare policy shown clearly before you pay.",
  },
]

export const reviews: Review[] = [
  {
    quote:
      "“Selecting exact window seats in Coach C on Subarna Express took less than two minutes, and my QR ticket arrived in my inbox immediately after SSLCommerz verification.”",
    initials: "RU",
    name: "Rahim Uddin",
    journey: "Dhaka → Chattogram · AC Chair",
    tone: "success",
  },
  {
    quote:
      "“Clear fare breakdowns with zero hidden fees. Being able to look up my booking with just my reference code and phone number at the station is effortless.”",
    initials: "TA",
    name: "Tasnim Akter",
    journey: "Dhaka → Rajshahi · Snigdha",
    tone: "info",
  },
  {
    quote:
      "“The 15-minute seat hold gave me time to confirm my family’s NID details calmly without losing our seats during peak holiday travel.”",
    initials: "FK",
    name: "Farhan Karim",
    journey: "Dhaka → Sylhet · Parabat Express",
    tone: "warning",
  },
]

export const faqs: Faq[] = [
  {
    question: "How long are my selected seats held?",
    answer:
      "The hold time for your booking is displayed clearly at the review step before you proceed to payment.",
  },
  {
    question: "When is my booking confirmed?",
    answer:
      "A booking is confirmed only after server-side verification of your SSLCommerz payment.",
  },
  {
    question: "Where do I find my electronic ticket?",
    answer:
      "Your ticket is emailed to your contact address and available anytime in My bookings.",
  },
  {
    question: "Can I cancel my booking online?",
    answer:
      "Eligible bookings can be cancelled from Booking details, subject to the applicable fare policy.",
  },
  {
    question: "How are fares calculated?",
    answer:
      "Fares and applicable charges are computed by the server based on your route segment and travel class.",
  },
  {
    question: "Can I look up a booking without signing in?",
    answer:
      "Yes, use your booking reference and the email or phone number used at purchase.",
  },
]

export const footerColumns: FooterColumn[] = [
  {
    title: "Travel",
    links: [
      { label: "Search trains", href: "/#journey-search" },
      { label: "Popular corridors", href: "/#popular-routes" },
      { label: "Travel classes", href: "/#travel-classes" },
      { label: "About Bangladesh Railway", href: "/about" },
    ],
  },
  {
    title: "Manage & Support",
    links: [
      { label: "My bookings", href: "/dashboard/passenger/bookings" },
      { label: "Guest booking lookup", href: "/lookup" },
      { label: "Cancellation & refunds", href: "/help" },
      { label: "Help Centre", href: "/help" },
    ],
  },
]

export const toneClasses: Record<Tone, { badge: string; avatar: string }> = {
  success: {
    badge: "bg-success-surface text-on-success-surface",
    avatar: "bg-success-surface text-on-success-surface",
  },
  info: {
    badge: "bg-info-surface text-on-info-surface",
    avatar: "bg-info-surface text-on-info-surface",
  },
  neutral: {
    badge: "bg-surface-subtle text-on-surface",
    avatar: "bg-surface-subtle text-on-surface",
  },
  warning: {
    badge: "bg-warning-surface text-on-warning-surface",
    avatar: "bg-warning-surface text-on-warning-surface",
  },
}
