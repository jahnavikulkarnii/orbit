import type { Issue, Priority } from './types'

// How issues are ordered inside each status group (list) and column (board).
export type SortKey = 'priority' | 'created' | 'updated' | 'title'

export const SORT_KEYS: SortKey[] = ['priority', 'created', 'updated', 'title']

export const SORT_NAME: Record<SortKey, string> = {
  priority: 'Priority',
  created: 'Newest',
  updated: 'Recently updated',
  title: 'Title (A–Z)',
}

// Urgent (1) first, Low (4) after it, and "No priority" (0) last, like Linear.
const priorityRank = (p: Priority) => (p === 0 ? 5 : p)
const idNumber = (i: Issue) => Number(i.id.slice(4))

const COMPARE: Record<SortKey, (a: Issue, b: Issue) => number> = {
  priority: (a, b) => priorityRank(a.priority) - priorityRank(b.priority),
  created: (a, b) => b.createdAt - a.createdAt,
  updated: (a, b) => b.updatedAt - a.updatedAt,
  // numeric: true so "Step 2" comes before "Step 10"; sensitivity: 'base' ignores case and accents.
  title: (a, b) => a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: 'base' }),
}

// Returns a new sorted array (never sorts in place, so the stored list isn't touched).
// Ties are broken by issue number, newest first, so the order is always the same.
export function sortIssues(issues: Issue[], key: SortKey): Issue[] {
  return [...issues].sort((a, b) => COMPARE[key](a, b) || idNumber(b) - idNumber(a))
}

// For a saved preference: anything unknown falls back to the default.
export function toSortKey(value: unknown): SortKey {
  return SORT_KEYS.includes(value as SortKey) ? (value as SortKey) : 'priority'
}
