import { useState } from 'react'
import { STATUS_LABEL, STATUS_ORDER, type Issue, type Status } from '../types'
import { StatusIcon } from './Icons'
import { IssueRow } from './IssueRow'

interface Props {
  issues: Issue[]
  onNewIssue: (status?: Status) => void
  isFiltered?: boolean
  onClearFilters?: () => void
  selectedId?: string | null
  onOpen?: (id: string) => void
  onDeleted?: (id: string) => void
}

// Groups issues by status. Each group header can collapse; empty groups are hidden.
export function IssueList({ issues, onNewIssue, isFiltered, onClearFilters, selectedId, onOpen, onDeleted }: Props) {
  const [collapsed, setCollapsed] = useState<Set<Status>>(new Set())

  if (issues.length === 0 && isFiltered) {
    return (
      <div className="grid flex-1 place-items-center p-8 text-center">
        <div className="animate-pop">
          <p className="mb-1 text-text">No issues match your search</p>
          <p className="mb-4 text-muted">Try a different word, or clear the filters.</p>
          <button onClick={onClearFilters} className="rounded-md border border-border bg-raised px-3 py-1.5 hover:bg-hover">Clear filters</button>
        </div>
      </div>
    )
  }

  if (issues.length === 0) {
    return (
      <div className="grid flex-1 place-items-center p-8 text-center">
        <div className="animate-pop">
          <div className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-full border border-border text-muted">◎</div>
          <p className="mb-1 text-text">No issues here yet</p>
          <p className="mb-4 text-muted">Create one to start tracking work.</p>
          <button onClick={() => onNewIssue()} className="rounded-md bg-accent px-3 py-1.5 text-white transition-opacity hover:opacity-90">
            New issue <kbd className="ml-1 opacity-70">C</kbd>
          </button>
        </div>
      </div>
    )
  }

  const toggle = (s: Status) =>
    setCollapsed((prev) => {
      const next = new Set(prev)
      if (next.has(s)) next.delete(s)
      else next.add(s)
      return next
    })

  return (
    <div className="flex-1 overflow-y-auto">
      {STATUS_ORDER.map((status) => {
        const group = issues.filter((i) => i.status === status)
        if (group.length === 0) return null
        const isOpen = !collapsed.has(status)
        return (
          <section key={status} aria-label={STATUS_LABEL[status]}>
            <div className="sticky top-0 z-10 flex h-9 items-center gap-2 border-b border-border bg-raised px-4">
              <button onClick={() => toggle(status)} aria-expanded={isOpen} className="flex items-center gap-2 rounded px-1 hover:bg-hover">
                <span className={`inline-block text-[10px] text-faint transition-transform ${isOpen ? 'rotate-90' : ''}`}>▶</span>
                <StatusIcon status={status} />
                <span className="font-medium">{STATUS_LABEL[status]}</span>
                <span className="text-muted">{group.length}</span>
              </button>
              <button onClick={() => onNewIssue(status)} aria-label={`New issue in ${STATUS_LABEL[status]}`} className="ml-auto rounded px-1.5 text-muted hover:bg-hover hover:text-text">
                +
              </button>
            </div>
            {isOpen && (<ul>{group.map((issue) => (<IssueRow key={issue.id} issue={issue} selected={issue.id === selectedId} onOpen={onOpen} onDeleted={onDeleted} />))}</ul>)}
          </section>
        )
      })}
    </div>
  )
}
