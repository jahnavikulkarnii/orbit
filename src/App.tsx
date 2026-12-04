import { useEffect, useMemo, useState } from 'react'
import { IssueList } from './components/IssueList'
import { NewIssueModal } from './components/NewIssueModal'
import { Sidebar, type View } from './components/Sidebar'
import { useIssues } from './store'
import type { Issue, Status } from './types'

const VIEW_TITLE: Record<View, string> = { all: 'All issues', active: 'Active', backlog: 'Backlog' }

function inView(issue: Issue, view: View) {
  if (view === 'active') return issue.status === 'todo' || issue.status === 'in_progress'
  if (view === 'backlog') return issue.status === 'backlog'
  return true
}

// Ignore single-key shortcuts while the user is typing in a field.
function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)
}

export default function App() {
  const { state } = useIssues()
  const [view, setView] = useState<View>('all')
  const [modalStatus, setModalStatus] = useState<Status | null>(null)

  const counts = useMemo(
    () => ({
      all: state.issues.length,
      active: state.issues.filter((i) => inView(i, 'active')).length,
      backlog: state.issues.filter((i) => inView(i, 'backlog')).length,
    }),
    [state.issues],
  )
  const visible = useMemo(() => state.issues.filter((i) => inView(i, view)), [state.issues, view])

  const openNew = (status?: Status) => setModalStatus(status ?? (view === 'backlog' ? 'backlog' : 'todo'))

  // Global shortcut: C opens "New issue".
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (modalStatus || isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key.toLowerCase() === 'c') {
        e.preventDefault()
        openNew()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="flex h-full">
      <Sidebar view={view} onView={setView} onNewIssue={() => openNew()} counts={counts} />
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-11 shrink-0 items-center gap-2 border-b border-border px-4">
          <h1 className="font-medium">{VIEW_TITLE[view]}</h1>
          <span className="text-muted">{visible.length}</span>
        </header>
        <IssueList issues={visible} onNewIssue={openNew} />
      </main>
      {modalStatus && <NewIssueModal initialStatus={modalStatus} onClose={() => setModalStatus(null)} />}
    </div>
  )
}
