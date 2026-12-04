import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Board } from './components/Board'
import { CommandPalette, type Command } from './components/CommandPalette'
import { Header } from './components/Header'
import { IssueList } from './components/IssueList'
import { NewIssueModal } from './components/NewIssueModal'
import { ShortcutsHelp } from './components/ShortcutsHelp'
import { Sidebar, type View } from './components/Sidebar'
import { useIssues } from './store'
import type { Issue, Priority, Status } from './types'

const VIEW_TITLE: Record<View, string> = { all: 'All issues', active: 'Active', backlog: 'Backlog' }

function inView(issue: Issue, view: View) {
  if (view === 'active') return issue.status === 'todo' || issue.status === 'in_progress'
  if (view === 'backlog') return issue.status === 'backlog'
  return true
}

function matches(issue: Issue, query: string, priority: Priority | 'any') {
  if (priority !== 'any' && issue.priority !== priority) return false
  const q = query.trim().toLowerCase()
  if (!q) return true
  return issue.title.toLowerCase().includes(q) || issue.id.toLowerCase().includes(q) || issue.description.toLowerCase().includes(q)
}

// Ignore single-key shortcuts while the user is typing in a field.
function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)
}

export default function App() {
  const { state } = useIssues()
  const [view, setView] = useState<View>('all')
  const [query, setQuery] = useState('')
  const [priority, setPriority] = useState<Priority | 'any'>('any')
  const [modalStatus, setModalStatus] = useState<Status | null>(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const [layout, setLayout] = useState<'list' | 'board'>(() => {
    try { return localStorage.getItem('orbit.layout') === 'board' ? 'board' : 'list' } catch { return 'list' }
  })
  useEffect(() => { try { localStorage.setItem('orbit.layout', layout) } catch { /* ignore */ } }, [layout])

  const counts = useMemo(
    () => ({
      all: state.issues.length,
      active: state.issues.filter((i) => inView(i, 'active')).length,
      backlog: state.issues.filter((i) => inView(i, 'backlog')).length,
    }),
    [state.issues],
  )
  const visible = useMemo(
    () => state.issues.filter((i) => inView(i, view) && matches(i, query, priority)),
    [state.issues, view, query, priority],
  )
  const isFiltered = query.trim() !== '' || priority !== 'any'
  const anyOverlay = modalStatus !== null || paletteOpen || helpOpen

  const openNew = useCallback((status?: Status) => setModalStatus(status ?? (view === 'backlog' ? 'backlog' : 'todo')), [view])
  const clearFilters = () => { setQuery(''); setPriority('any') }

  const commands: Command[] = useMemo(() => [
    { id: 'new', section: 'Issues', label: 'Create new issue', hint: 'C', run: () => openNew() },
    { id: 'search', section: 'Issues', label: 'Search issues', hint: '/', run: () => setTimeout(() => searchRef.current?.focus(), 0) },
    { id: 'layout-list', section: 'Navigate', label: 'Show as list', hint: 'Ctrl B', run: () => setLayout('list') },
    { id: 'layout-board', section: 'Navigate', label: 'Show as board', hint: 'Ctrl B', run: () => setLayout('board') },
    { id: 'go-all', section: 'Navigate', label: 'Go to All issues', run: () => setView('all') },
    { id: 'go-active', section: 'Navigate', label: 'Go to Active', run: () => setView('active') },
    { id: 'go-backlog', section: 'Navigate', label: 'Go to Backlog', run: () => setView('backlog') },
    ...([1, 2, 3, 4, 0] as Priority[]).map((p) => ({ id: `prio-${p}`, section: 'Filter', label: `Show priority: ${['No priority', 'Urgent', 'High', 'Medium', 'Low'][p]}`, run: () => setPriority(p) })),
    { id: 'clear', section: 'Filter', label: 'Clear filters', run: clearFilters },
    { id: 'help', section: 'Help', label: 'Keyboard shortcuts', hint: '?', run: () => setHelpOpen(true) },
  ], [openNew])

  // Global keyboard shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((o) => !o)
        return
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b' && !anyOverlay) {
        e.preventDefault()
        setLayout((l) => (l === 'list' ? 'board' : 'list'))
        return
      }
      if (anyOverlay || isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key.toLowerCase() === 'c') { e.preventDefault(); openNew() }
      else if (e.key === '/') { e.preventDefault(); searchRef.current?.focus() }
      else if (e.key === '?') { e.preventDefault(); setHelpOpen(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [anyOverlay, openNew])

  return (
    <div className="flex h-full">
      <Sidebar view={view} onView={setView} onNewIssue={() => openNew()} counts={counts} />
      <main className="flex min-w-0 flex-1 flex-col">
        <Header
          ref={searchRef}
          title={VIEW_TITLE[view]}
          count={visible.length}
          query={query}
          onQuery={setQuery}
          priority={priority}
          onPriority={setPriority}
          onOpenPalette={() => setPaletteOpen(true)}
          layout={layout}
          onLayout={setLayout}
        />
        {layout === 'board' && !(isFiltered && visible.length === 0) ? (
          <Board issues={visible} onNewIssue={openNew} />
        ) : (
          <IssueList issues={visible} onNewIssue={openNew} isFiltered={isFiltered} onClearFilters={clearFilters} />
        )}
      </main>
      {modalStatus && <NewIssueModal initialStatus={modalStatus} onClose={() => setModalStatus(null)} />}
      {paletteOpen && <CommandPalette commands={commands} onClose={() => setPaletteOpen(false)} />}
      {helpOpen && <ShortcutsHelp onClose={() => setHelpOpen(false)} extra={[['Ctrl/⌘ + B', 'Switch list / board'], ['[  ]', 'Move focused card left / right']]} />}
    </div>
  )
}
