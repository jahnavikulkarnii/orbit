// Pure data logic for Orbit: types, the reducer (create / update / delete / reset / undo) and loading saved data.
// No React here, so it can be tested directly (see reducer.test.ts).
import type { Issue, Priority, Status } from './types'
import { SEED_ISSUES } from './seed'

export const STORAGE_KEY = 'orbit.v1'
const MAX_UNDO = 50

export interface Saved {
  issues: Issue[]
  nextNumber: number // used to build the next id, ORB-<n>
}

export interface State extends Saved {
  past: Saved[] // undo history, newest last (kept in memory only)
}

export type Action =
  | { type: 'create'; title: string; description: string; status: Status; priority: Priority }
  | { type: 'update'; id: string; changes: Partial<Pick<Issue, 'title' | 'description' | 'status' | 'priority'>> }
  | { type: 'delete'; id: string }
  | { type: 'reset' }
  | { type: 'undo' }

// Applies one change and returns the new saved data. Pure: no side effects.
function apply(s: Saved, action: Exclude<Action, { type: 'undo' }>): Saved {
  const now = Date.now()
  switch (action.type) {
    case 'create': {
      const issue: Issue = {
        id: `ORB-${s.nextNumber}`,
        title: action.title.trim(),
        description: action.description.trim(),
        status: action.status,
        priority: action.priority,
        createdAt: now,
        updatedAt: now,
      }
      return { issues: [issue, ...s.issues], nextNumber: s.nextNumber + 1 }
    }
    case 'update':
      return { ...s, issues: s.issues.map((i) => (i.id === action.id ? { ...i, ...action.changes, updatedAt: now } : i)) }
    case 'delete':
      return { ...s, issues: s.issues.filter((i) => i.id !== action.id) }
    case 'reset':
      return { issues: SEED_ISSUES, nextNumber: SEED_ISSUES.length + 1 }
  }
}

// Every change first saves a snapshot of the current data, so Ctrl/Cmd+Z can restore it.
export function reducer(state: State, action: Action): State {
  if (action.type === 'undo') {
    const prev = state.past[state.past.length - 1]
    if (!prev) return state
    return { ...prev, past: state.past.slice(0, -1) }
  }
  const snapshot: Saved = { issues: state.issues, nextNumber: state.nextNumber }
  const next = apply(snapshot, action)
  if (next.issues === state.issues) return state // nothing changed
  return { ...next, past: [...state.past, snapshot].slice(-MAX_UNDO) }
}

// Load saved data; fall back to the seed if storage is empty, blocked or corrupted.
export function loadInitial(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Saved
      if (Array.isArray(parsed.issues) && typeof parsed.nextNumber === 'number') return { ...parsed, past: [] }
    }
  } catch {
    /* private mode or bad JSON: use seed */
  }
  return { issues: SEED_ISSUES, nextNumber: SEED_ISSUES.length + 1, past: [] }
}
