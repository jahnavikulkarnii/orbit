// Pure data logic for Orbit: types, the reducer (create / update / delete / reset / undo / redo) and loading saved data.
// No React here, so it can be tested directly (see reducer.test.ts).
import { LABELS, MEMBERS, PRIORITY_LABEL, STATUS_LABEL, type Issue, type Label, type Priority, type Status } from './types'
import { SEED_ISSUES } from './seed'

export const STORAGE_KEY = 'orbit.v1'
const MAX_UNDO = 50

export interface Saved {
  issues: Issue[]
  nextNumber: number // used to build the next id, ORB-<n>
}

export interface State extends Saved {
  past: Saved[] // undo history, newest last (kept in memory only)
  future: Saved[] // redo history: states you undid, newest last
}

export type Action =
  | { type: 'create'; title: string; description: string; status: Status; priority: Priority; labels?: Label[]; assignee?: string | null }
  | { type: 'update'; id: string; changes: Partial<Pick<Issue, 'title' | 'description' | 'status' | 'priority' | 'labels' | 'assignee'>> }
  | { type: 'delete'; id: string }
  | { type: 'reset' }
  | { type: 'undo' }
  | { type: 'redo' }

// Keeps only known labels, once each, in the fixed LABELS order, so the same set always
// looks the same and compares equal.
export function cleanLabels(labels: unknown): Label[] {
  return Array.isArray(labels) ? LABELS.filter((l) => labels.includes(l)) : []
}

// A known team member's id, or null (unassigned). Anything else, e.g. a removed member
// in old saved data, becomes unassigned instead of showing a broken avatar.
export function cleanAssignee(id: unknown): string | null {
  return MEMBERS.some((m) => m.id === id) ? (id as string) : null
}

// Field comparison that also treats two label lists with the same items as equal.
function same(a: unknown, b: unknown) {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => x === b[i])
  return a === b
}

// Applies one change and returns the new saved data. Pure: no side effects.
function apply(s: Saved, action: Exclude<Action, { type: 'undo' } | { type: 'redo' }>): Saved {
  const now = Date.now()
  switch (action.type) {
    case 'create': {
      if (!action.title.trim()) return s // an issue needs a title
      const issue: Issue = {
        id: `ORB-${s.nextNumber}`,
        title: action.title.trim(),
        description: action.description.trim(),
        status: action.status,
        priority: action.priority,
        labels: cleanLabels(action.labels),
        assignee: cleanAssignee(action.assignee),
        createdAt: now,
        updatedAt: now,
      }
      return { issues: [issue, ...s.issues], nextNumber: s.nextNumber + 1 }
    }
    case 'update': {
      const old = s.issues.find((i) => i.id === action.id)
      const changes = { ...action.changes }
      if ('labels' in changes) changes.labels = cleanLabels(changes.labels)
      if ('assignee' in changes) changes.assignee = cleanAssignee(changes.assignee)
      // Unknown id, or every field already has that value: nothing to save, so no undo step either.
      if (!old || Object.entries(changes).every(([k, v]) => same(old[k as keyof Issue], v))) return s
      return { ...s, issues: s.issues.map((i) => (i === old ? { ...i, ...changes, updatedAt: now } : i)) }
    }
    case 'delete':
      if (!s.issues.some((i) => i.id === action.id)) return s
      return { ...s, issues: s.issues.filter((i) => i.id !== action.id) }
    case 'reset':
      return { issues: SEED_ISSUES, nextNumber: SEED_ISSUES.length + 1 }
  }
}

// Every change first saves a snapshot of the current data, so Ctrl/Cmd+Z can restore it.
// Undo moves the current data onto `future`; redo moves it back. Any new change clears `future`,
// because you can't redo into a timeline that no longer exists (same as text editors).
export function reducer(state: State, action: Action): State {
  const current: Saved = { issues: state.issues, nextNumber: state.nextNumber }
  if (action.type === 'undo') {
    const prev = state.past[state.past.length - 1]
    if (!prev) return state
    return { ...prev, past: state.past.slice(0, -1), future: [...state.future, current] }
  }
  if (action.type === 'redo') {
    const next = state.future[state.future.length - 1]
    if (!next) return state
    return { ...next, past: [...state.past, current].slice(-MAX_UNDO), future: state.future.slice(0, -1) }
  }
  const next = apply(current, action)
  if (next.issues === state.issues) return state // nothing changed
  return { ...next, past: [...state.past, current].slice(-MAX_UNDO), future: [] }
}

// Checks one saved issue field by field, so a hand-edited or old-format entry can't crash the UI.
function isIssue(x: unknown): x is Issue {
  const i = x as Issue
  return (
    typeof i === 'object' && i !== null &&
    typeof i.id === 'string' && /^ORB-\d+$/.test(i.id) &&
    typeof i.title === 'string' && typeof i.description === 'string' &&
    i.status in STATUS_LABEL && i.priority in PRIORITY_LABEL && Array.isArray(i.labels) &&
    (i.assignee === null || typeof i.assignee === 'string') &&
    typeof i.createdAt === 'number' && typeof i.updatedAt === 'number'
  )
}

// Turns the raw localStorage string into data the app can trust, or null if it's unusable.
// Bad entries are dropped (not the whole list), duplicate ids keep the first copy, and
// nextNumber is raised past the highest id so a new issue can never reuse an existing id.
export function parseSaved(raw: string | null): Saved | null {
  if (!raw) return null
  let parsed: { issues?: unknown; nextNumber?: unknown }
  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }
  if (!parsed || !Array.isArray(parsed.issues)) return null
  const seen = new Set<string>()
  const issues = parsed.issues
    // Data saved before labels or assignees existed lacks those fields: treat as none / unassigned.
    .map((x) => (typeof x === 'object' && x !== null
      ? { ...x, labels: cleanLabels((x as Issue).labels), assignee: cleanAssignee((x as Issue).assignee) }
      : x))
    .filter((x): x is Issue => isIssue(x) && !seen.has(x.id) && !!seen.add(x.id))
  const highest = Math.max(0, ...issues.map((i) => Number(i.id.slice(4))))
  const stored = typeof parsed.nextNumber === 'number' && Number.isInteger(parsed.nextNumber) ? parsed.nextNumber : 0
  return { issues, nextNumber: Math.max(stored, highest + 1) }
}

// Load saved data; fall back to the seed if storage is empty, blocked or corrupted.
export function loadInitial(): State {
  let saved: Saved | null = null
  try {
    saved = parseSaved(localStorage.getItem(STORAGE_KEY))
  } catch {
    /* storage blocked (e.g. some private modes): use seed */
  }
  if (saved) return { ...saved, past: [], future: [] }
  return { issues: SEED_ISSUES, nextNumber: SEED_ISSUES.length + 1, past: [], future: [] }
}
