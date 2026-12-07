import type { Metadata } from "next"
import {
  JetBrains_Mono,
  Newsreader,
  Noto_Sans_Bengali,
  Plus_Jakarta_Sans,
} from "next/font/google"
import { Toaster } from "sonner"

import "./globals.css"
import { MotionProvider } from "@/components/animations/MotionProvider"
import { cn } from "@/lib/utils"

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-newsreader",
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-jakarta",
})

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-jetbrains",
})

const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-noto-bengali",
})

export const metadata: Metadata = {
  title: "Railway — Bangladesh Railway ticket booking",
  description:
    "Search trains, compare fares, and book Bangladesh Railway tickets with server-verified fares and digital tickets.",
}

/**
 * Root document shell only: fonts, providers, and the toaster. Public chrome
 * (header, footer, mobile tab bar) lives in the `(public-route)` group layout
 * so auth and dashboard routes are not wrapped in the marketing navigation.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={cn(
        newsreader.variable,
        jakarta.variable,
        jetbrains.variable,
        notoBengali.variable,
        "font-body antialiased"
      )}
    >
      <body>
        <MotionProvider>
          {children}
          <Toaster richColors position="bottom-right" />
        </MotionProvider>
      </body>
    </html>
  )
}
