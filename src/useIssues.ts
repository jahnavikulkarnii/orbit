import { createContext, useContext } from 'react'
import type { Action, State } from './reducer'

// Shared context for the issue store. Components call useIssues() to read state and dispatch changes.
export const IssueContext = createContext<{ state: State; dispatch: (a: Action) => void } | null>(null)

export function useIssues() {
  const ctx = useContext(IssueContext)
  if (!ctx) throw new Error('useIssues must be used inside IssueProvider')
  return ctx
}
