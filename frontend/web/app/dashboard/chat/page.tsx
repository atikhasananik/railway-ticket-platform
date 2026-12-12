import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { ChatView } from "@/components/dashboard/chat/ChatView"
import { CHAT_PATH } from "@/config/chat"
import { loadSession } from "@/lib/auth-server"

export const metadata: Metadata = {
  title: "AI assistant — Railway",
  description: "Ask the Railway assistant about fares, schedules and bookings.",
}

/** Shared route: every signed-in role sees the same assistant preview. */
export default async function ChatPage() {
  const session = await loadSession()
  if (!session) redirect(`/login?next=${CHAT_PATH}`)

  return <ChatView userName={session.user.name} />
}
