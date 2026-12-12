import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Board } from './components/Board'
import { CommandPalette, type Command } from './components/CommandPalette'
import { Header } from './components/Header'
import { IssueDetail } from './components/IssueDetail'
import { IssueList } from './components/IssueList'
import { NewIssueModal } from './components/NewIssueModal'
import { ShortcutsHelp } from './components/ShortcutsHelp'
import { Sidebar, type View } from './components/Sidebar'
import { Toast, type ToastData } from './components/Toast'
import { useIssues } from './useIssues'
import { useIssueRoute } from './useIssueRoute'
import { issueLink } from './route'
import { SORT_KEYS, SORT_NAME, sortIssues, toSortKey, type SortKey } from './sort'
import { LABEL_NAME, LABELS, MEMBERS, PRIORITY_LABEL, STATUS_ORDER, type Issue, type Label, type Priority, type Status } from './types'

const VIEW_TITLE: Record<View, string> = { all: 'All issues', active: 'Active', backlog: 'Backlog' }
type Layout = 'list' | 'board'

function inView(issue: Issue, view: View) {
  if (view === 'active') return issue.status === 'todo' || issue.status === 'in_progress'
  if (view === 'backlog') return issue.status === 'backlog'
  return true
}

function matches(issue: Issue, query: string, priority: Priority | 'any', label: Label | 'any') {
  if (priority !== 'any' && issue.priority !== priority) return false
  if (label !== 'any' && !issue.labels.includes(label)) return false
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
  const { state, dispatch } = useIssues()
  const [view, setView] = useState<View>('all')
  const [query, setQuery] = useState('')
  const [priority, setPriority] = useState<Priority | 'any'>('any')
  const [label, setLabel] = useState<Label | 'any'>('any')
  const [modalStatus, setModalStatus] = useState<Status | null>(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [openId, setOpenId] = useIssueRoute()
  const [toast, setToast] = useState<ToastData | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const [layout, setLayout] = useState<Layout>(() => {
    try { return localStorage.getItem('orbit.layout') === 'board' ? 'board' : 'list' } catch { return 'list' }
  })
  useEffect(() => { try { localStorage.setItem('orbit.layout', layout) } catch { /* ignore */ } }, [layout])

  // Sort order is a personal preference, so it is remembered like the layout and theme.
  const [sort, setSort] = useState<SortKey>(() => {
    try { return toSortKey(localStorage.getItem('orbit.sort')) } catch { return 'priority' }
  })
  useEffect(() => { try { localStorage.setItem('orbit.sort', sort) } catch { /* ignore */ } }, [sort])

  // Theme: saved choice, otherwise follow the operating system.
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('orbit.theme')
      if (saved === 'light' || saved === 'dark') return saved
    } catch { /* ignore */ }
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  })
  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
    try { localStorage.setItem('orbit.theme', theme) } catch { /* ignore */ }
  }, [theme])
  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [])
  const [menuOpen, setMenuOpen] = useState(false)

  const counts = useMemo(
    () => ({
      all: state.issues.length,
      active: state.issues.filter((i) => inView(i, 'active')).length,
      backlog: state.issues.filter((i) => inView(i, 'backlog')).length,
    }),
    [state.issues],
  )
  const visible = useMemo(
    () => sortIssues(state.issues.filter((i) => inView(i, view) && matches(i, query, priority, label)), sort),
    [state.issues, view, query, priority, label, sort],
  )
  // Same order as the list on screen, used for J/K navigation.
  const ordered = useMemo(() => STATUS_ORDER.flatMap((s) => visible.filter((i) => i.status === s)), [visible])
  const openIssue = state.issues.find((i) => i.id === openId) ?? null
  const isFiltered = query.trim() !== '' || priority !== 'any' || label !== 'any'
  const anyOverlay = modalStatus !== null || paletteOpen || helpOpen

  const showToast = useCallback((message: string, action?: ToastData['action']) => setToast({ id: Date.now(), message, action }), [])

  // A link can point at an issue that doesn't exist (typo, or deleted since). No panel opens;
  // a notice says so, and when the notice closes the bad id is removed from the address.
  const missingId = openId && !openIssue ? openId : null
  const shownToast: ToastData | null = missingId ? { id: -1, message: `${missingId} doesn't exist` } : toast
  const onToastDone = useCallback(() => {
    if (missingId) setOpenId(null, { replace: true })
    else setToast(null)
  }, [missingId, setOpenId])

  // The open issue (even one opened from a link) is always the selected one.
  const activeId = openIssue?.id ?? selectedId

  // Tab title follows the open issue, so a bookmark or shared tab says what it is.
  useEffect(() => {
    document.title = openIssue ? `${openIssue.id} ${openIssue.title} · Orbit` : 'Orbit · Issue tracker'
  }, [openIssue])

  // Copies the shareable link. The clipboard can be unavailable (old browser, no permission),
  // so say where the link is instead of failing silently.
  const copyLink = useCallback(async (id: string) => {
    const link = issueLink(id, window.location)
    try {
      await navigator.clipboard.writeText(link)
      showToast(`Link to ${id} copied`)
    } catch {
      showToast(`Couldn't copy. The link is in the address bar.`)
    }
  }, [showToast])

  const closeIssue = useCallback(() => {
    if (openId) setSelectedId(openId) // keep the row highlighted after closing
    setOpenId(null)
  }, [openId, setOpenId])
  const undo = useCallback(() => {
    if (state.past.length === 0) { showToast('Nothing to undo'); return }
    dispatch({ type: 'undo' })
    showToast('Undone')
  }, [state.past.length, dispatch, showToast])
  const redo = useCallback(() => {
    if (state.future.length === 0) { showToast('Nothing to redo'); return }
    dispatch({ type: 'redo' })
    showToast('Redone')
  }, [state.future.length, dispatch, showToast])
  const onDeleted = useCallback((id: string) => {
    if (openId === id) setOpenId(null, { replace: true }) // no Back step to a deleted issue
    showToast(`Deleted ${id}`, { label: 'Undo', run: () => dispatch({ type: 'undo' }) })
  }, [openId, setOpenId, dispatch, showToast])

  const openNew = useCallback((status?: Status) => setModalStatus(status ?? (view === 'backlog' ? 'backlog' : 'todo')), [view])
  const clearFilters = () => { setQuery(''); setPriority('any'); setLabel('any') }
  const open = useCallback((id: string) => { setSelectedId(id); setOpenId(id) }, [setOpenId])

  const commands: Command[] = useMemo(() => [
    { id: 'new', section: 'Issues', label: 'Create new issue', hint: 'C', run: () => openNew() },
    { id: 'search', section: 'Issues', label: 'Search issues', hint: '/', run: () => setTimeout(() => searchRef.current?.focus(), 0) },
    { id: 'undo', section: 'Issues', label: 'Undo last change', hint: 'Ctrl Z', run: undo },
    { id: 'redo', section: 'Issues', label: 'Redo', hint: 'Ctrl Shift Z', run: redo },
    { id: 'layout-list', section: 'Navigate', label: 'Show as list', hint: 'Ctrl B', run: () => setLayout('list') },
    { id: 'layout-board', section: 'Navigate', label: 'Show as board', hint: 'Ctrl B', run: () => setLayout('board') },
    { id: 'go-all', section: 'Navigate', label: 'Go to All issues', run: () => setView('all') },
    { id: 'go-active', section: 'Navigate', label: 'Go to Active', run: () => setView('active') },
    { id: 'go-backlog', section: 'Navigate', label: 'Go to Backlog', run: () => setView('backlog') },
    ...([1, 2, 3, 4, 0] as Priority[]).map((p) => ({ id: `prio-${p}`, section: 'Filter', label: `Show priority: ${PRIORITY_LABEL[p]}`, run: () => setPriority(p) })),
    ...LABELS.map((l) => ({ id: `label-${l}`, section: 'Filter', label: `Show label: ${LABEL_NAME[l]}`, run: () => setLabel(l) })),
    { id: 'clear', section: 'Filter', label: 'Clear filters', run: clearFilters },
    ...SORT_KEYS.map((k) => ({ id: `sort-${k}`, section: 'Sort', label: `Sort by: ${SORT_NAME[k]}`, run: () => setSort(k) })),
    { id: 'theme', section: 'Settings', label: 'Toggle light / dark theme', run: toggleTheme },
    { id: 'reset', section: 'Settings', label: 'Reset demo data', run: () => { dispatch({ type: 'reset' }); setOpenId(null); showToast('Demo data restored', { label: 'Undo', run: () => dispatch({ type: 'undo' }) }) } },
    ...state.issues.map((i) => ({ id: `open-${i.id}`, section: 'Open issue', label: `${i.id}  ${i.title}`, run: () => open(i.id) })),
    ...(openIssue ? [{ id: 'copy-link', section: 'Issues', label: `Copy link to ${openIssue.id}`, run: () => void copyLink(openIssue.id) }] : []),
    // Assign the open issue without leaving the keyboard.
    ...(openIssue
      ? [...MEMBERS.map((m) => ({ id: `assign-${m.id}`, label: m.name, assignee: m.id as string | null })), { id: 'assign-none', label: 'nobody (unassign)', assignee: null }]
          .filter((a) => a.assignee !== openIssue.assignee)
          .map((a) => ({ id: a.id, section: 'Assign', label: `Assign ${openIssue.id} to ${a.label}`, run: () => dispatch({ type: 'update', id: openIssue.id, changes: { assignee: a.assignee } }) }))
      : []),
    { id: 'help', section: 'Help', label: 'Keyboard shortcuts', hint: '?', run: () => setHelpOpen(true) },
  ], [openNew, undo, redo, state.issues, toggleTheme, dispatch, showToast, open, setOpenId, openIssue, copyLink])

  // Global keyboard shortcuts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey
      if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); setPaletteOpen((o) => !o); return }
      if (anyOverlay || isTyping(e.target)) return
      if (mod && e.key.toLowerCase() === 'b') { e.preventDefault(); setLayout((l) => (l === 'list' ? 'board' : 'list')); return }
      if ((mod && e.shiftKey && e.key.toLowerCase() === 'z') || (mod && e.key.toLowerCase() === 'y')) { e.preventDefault(); redo(); return }
      if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); return }
      if (mod || e.altKey) return
      const key = e.key.toLowerCase()
      if (key === 'c') { e.preventDefault(); openNew() }
      else if (e.key === '/') { e.preventDefault(); searchRef.current?.focus() }
      else if (e.key === '?') { e.preventDefault(); setHelpOpen(true) }
      else if (layout === 'list' && (key === 'j' || key === 'k' || e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        if (ordered.length === 0) return
        e.preventDefault()
        const step = key === 'j' || e.key === 'ArrowDown' ? 1 : -1
        const idx = ordered.findIndex((i) => i.id === activeId)
        const next = ordered[Math.min(Math.max(idx === -1 ? 0 : idx + step, 0), ordered.length - 1)]
        setSelectedId(next.id)
        if (openId) setOpenId(next.id)
        document.querySelector(`[data-issue-id="${next.id}"]`)?.scrollIntoView({ block: 'nearest' })
      } else if (e.key === 'Enter' && activeId && layout === 'list' && !(e.target as HTMLElement).closest('button, a, [tabindex]')) {
        // (A focused button or card handles its own Enter, so it opens the issue you're on.)
        e.preventDefault(); setOpenId(activeId)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [anyOverlay, openNew, undo, redo, layout, ordered, activeId, openId, setOpenId])

  return (
    <div className="flex h-full">
      <Sidebar
        view={view}
        onView={setView}
        onNewIssue={() => { setMenuOpen(false); openNew() }}
        counts={counts}
        theme={theme}
        onToggleTheme={toggleTheme}
        mobileOpen={menuOpen}
        onCloseMobile={() => setMenuOpen(false)}
      />
      <main className="flex min-w-0 flex-1 flex-col">
        <Header
          ref={searchRef}
          title={VIEW_TITLE[view]}
          count={visible.length}
          query={query}
          onQuery={setQuery}
          priority={priority}
          onPriority={setPriority}
          label={label}
          onLabel={setLabel}
          sort={sort}
          onSort={setSort}
          onOpenPalette={() => setPaletteOpen(true)}
          layout={layout}
          onLayout={setLayout}
          onOpenMenu={() => setMenuOpen(true)}
        />
        {layout === 'board' && !(isFiltered && visible.length === 0) ? (
          <Board issues={visible} onNewIssue={openNew} onOpen={open} />
        ) : (
          <IssueList
            issues={visible}
            onNewIssue={openNew}
            isFiltered={isFiltered}
            onClearFilters={clearFilters}
            selectedId={activeId}
            onOpen={open}
            onDeleted={onDeleted}
          />
        )}
        <p className="border-t border-border px-3 py-1.5 text-[11px] text-faint md:hidden">
          Clone Hackathon practice build · not affiliated with Linear
        </p>
      </main>
      {openIssue && <IssueDetail issue={openIssue} onClose={closeIssue} onDeleted={onDeleted} onCopyLink={copyLink} />}
      {modalStatus && <NewIssueModal initialStatus={modalStatus} onClose={() => setModalStatus(null)} />}
      {paletteOpen && <CommandPalette commands={commands} onClose={() => setPaletteOpen(false)} />}
      {helpOpen && (
        <ShortcutsHelp
          onClose={() => setHelpOpen(false)}
          extra={[
            ['Ctrl/⌘ + Z', 'Undo last change'],
            ['Ctrl/⌘ + Shift + Z', 'Redo (also Ctrl + Y)'],
            ['Ctrl/⌘ + B', 'Switch list / board'],
            ['J / K  or  ↓ / ↑', 'Move through issues'],
            ['Enter', 'Open selected issue'],
            ['[  ]', 'Move focused card left / right'],
          ]}
        />
      )}
      {shownToast && <Toast toast={shownToast} onDone={onToastDone} />}
    </div>
  )
}
