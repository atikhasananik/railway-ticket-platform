import type { Metadata } from "next"
import {
  JetBrains_Mono,
  Newsreader,
  Noto_Sans_Bengali,
  Plus_Jakarta_Sans,
} from "next/font/google"

import "./globals.css"
import { MotionProvider } from "@/components/animations/MotionProvider"
import { cn } from "@/lib/utils"
import { Toaster } from "sonner"
import { SiteFooter } from "@/components/layout/SiteFooter"
import { MobileTabBar } from "@/components/layout/MobileTabBar"
import { SiteHeader } from "@/components/layout/SiteHeader"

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
      <body className="pb-16 md:pb-0">
        <MotionProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
      <MobileTabBar />
          <Toaster richColors position="bottom-right" />
        </MotionProvider>
      </body>
    </html>
  )
}
