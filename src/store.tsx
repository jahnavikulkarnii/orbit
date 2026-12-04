import { createContext, useContext, useEffect, useReducer, type ReactNode } from 'react'
import type { Issue, Priority, Status } from './types'
import { SEED_ISSUES } from './seed'

const STORAGE_KEY = 'orbit.v1'

interface State {
  issues: Issue[]
  nextNumber: number // used to build the next id, ORB-<n>
}

type Action =
  | { type: 'create'; title: string; description: string; status: Status; priority: Priority }
  | { type: 'update'; id: string; changes: Partial<Pick<Issue, 'title' | 'description' | 'status' | 'priority'>> }
  | { type: 'delete'; id: string }

// The reducer is the only place state changes. Every action returns a new state object.
function reducer(state: State, action: Action): State {
  const now = Date.now()
  switch (action.type) {
    case 'create': {
      const issue: Issue = {
        id: `ORB-${state.nextNumber}`,
        title: action.title.trim(),
        description: action.description.trim(),
        status: action.status,
        priority: action.priority,
        createdAt: now,
        updatedAt: now,
      }
      return { issues: [issue, ...state.issues], nextNumber: state.nextNumber + 1 }
    }
    case 'update':
      return {
        ...state,
        issues: state.issues.map((i) => (i.id === action.id ? { ...i, ...action.changes, updatedAt: now } : i)),
      }
    case 'delete':
      return { ...state, issues: state.issues.filter((i) => i.id !== action.id) }
  }
}

// Load saved data; fall back to the seed if storage is empty, blocked or corrupted.
function loadInitial(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as State
      if (Array.isArray(parsed.issues) && typeof parsed.nextNumber === 'number') return parsed
    }
  } catch {
    /* private mode or bad JSON: use seed */
  }
  return { issues: SEED_ISSUES, nextNumber: SEED_ISSUES.length + 1 }
}

const IssueContext = createContext<{ state: State; dispatch: (a: Action) => void } | null>(null)

export function IssueProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitial)

  // Save after every change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* storage full or blocked: app keeps working in memory */
    }
  }, [state])

  return <IssueContext.Provider value={{ state, dispatch }}>{children}</IssueContext.Provider>
}

export function useIssues() {
  const ctx = useContext(IssueContext)
  if (!ctx) throw new Error('useIssues must be used inside IssueProvider')
  return ctx
}
