/** Initials for avatar fallbacks: first + last word, or the first two letters. */
export function getInitials(
  name: string | null | undefined,
  email: string | null | undefined
) {
  const source = (name ?? "").trim() || (email ?? "").trim()
  if (!source) return "?"

  const parts = source.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()

  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase()
}
