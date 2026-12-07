"use client"

import { useSyncExternalStore } from "react"

const query = "(prefers-reduced-motion: reduce)"

function subscribe(callback: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener("change", callback)
  return () => media.removeEventListener("change", callback)
}

function getSnapshot() {
  return window.matchMedia(query).matches
}

/**
 * Server-rendered markup always uses the no-preference branch. React reads
 * `getServerSnapshot` during hydration, then re-renders with the real value,
 * so components can branch on reduced motion without a hydration mismatch.
 */
function getServerSnapshot() {
  return false
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
