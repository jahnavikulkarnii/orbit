import { useEffect, useReducer, type ReactNode } from 'react'
import { IssueContext } from './useIssues'
import { loadInitial, reducer, STORAGE_KEY } from './reducer'

// Holds the issue data for the whole app and saves it after every change.
export function IssueProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitial)

  // Save after every change (undo history is not saved).
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ issues: state.issues, nextNumber: state.nextNumber }))
    } catch {
      /* storage full or blocked: app keeps working in memory */
    }
  }, [state.issues, state.nextNumber])

  return <IssueContext.Provider value={{ state, dispatch }}>{children}</IssueContext.Provider>
}
