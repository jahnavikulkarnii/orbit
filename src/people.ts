import { MEMBERS, type Member } from './types'

// "Meera Iyer" -> "MI", "Rohan" -> "RO", "  ada   lovelace " -> "AL", "" -> "?".
// Pure, so the avatar text can be unit-tested.
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[words.length - 1][0]).toUpperCase()
}

// Same id -> same colour every time (1 to 5), so a person is easy to spot across the app.
// Team members take colours in team order, so no two of the first five ever share one;
// any other id falls back to a hash of the id.
export function avatarTone(id: string): number {
  const index = MEMBERS.findIndex((m) => m.id === id)
  if (index !== -1) return (index % 5) + 1
  let hash = 0
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return (hash % 5) + 1
}

export function memberById(id: string | null): Member | null {
  return MEMBERS.find((m) => m.id === id) ?? null
}
