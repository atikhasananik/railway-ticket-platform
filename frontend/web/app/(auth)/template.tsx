import type { ReactNode } from "react"

import { PageTransition } from "@/components/animations/PageTransition"

/** Auth pages share the same quiet entrance as the rest of the site. */
export default function AuthTemplate({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>
}
