export type View = 'all' | 'active' | 'backlog'

const VIEWS: { id: View; label: string }[] = [
  { id: 'all', label: 'All issues' },
  { id: 'active', label: 'Active' },
  { id: 'backlog', label: 'Backlog' },
]

interface Props {
  view: View
  onView: (v: View) => void
  onNewIssue: () => void
  counts: Record<View, number>
  theme: 'dark' | 'light'
  onToggleTheme: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

// Fixed column on desktop; slide-out drawer below 768px.
export function Sidebar({ view, onView, onNewIssue, counts, theme, onToggleTheme, mobileOpen, onCloseMobile }: Props) {
  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={onCloseMobile} aria-hidden="true" />}
    <aside
      id="sidebar"
      className={`fixed inset-y-0 left-0 z-40 flex h-full w-64 shrink-0 flex-col border-r border-border bg-panel px-3 py-3 transition-transform duration-200 md:static md:z-auto md:w-60 md:translate-x-0 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="mb-4 flex items-center gap-2 px-2">
        <div className="grid h-6 w-6 place-items-center rounded-md bg-accent text-[11px] font-semibold text-white">IN</div>
        <span className="font-medium">Interstellar</span>
        <button onClick={onCloseMobile} aria-label="Close menu" className="ml-auto rounded px-1.5 text-muted hover:bg-hover md:hidden">✕</button>
      </div>

      <button
        onClick={onNewIssue}
        className="mb-4 flex items-center justify-between rounded-md border border-border bg-raised px-2.5 py-1.5 text-left text-text transition-colors hover:bg-hover"
      >
        <span>New issue</span>
        <kbd className="rounded border border-border px-1.5 text-[11px] text-muted">C</kbd>
      </button>

      <p className="mb-1 px-2 text-[11px] font-medium uppercase tracking-wide text-faint">Views</p>
      <nav className="flex flex-col gap-0.5" aria-label="Issue views">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            onClick={() => { onView(v.id); onCloseMobile() }}
            aria-current={view === v.id ? 'page' : undefined}
            className={`flex items-center justify-between rounded-md px-2 py-1.5 text-left transition-colors ${
              view === v.id ? 'bg-hover text-text' : 'text-muted hover:bg-hover hover:text-text'
            }`}
          >
            <span>{v.label}</span>
            <span className="text-[11px] text-faint">{counts[v.id]}</span>
          </button>
        ))}
      </nav>

      <button
        onClick={onToggleTheme}
        className="mt-auto mb-3 flex items-center justify-between rounded-md px-2 py-1.5 text-left text-muted transition-colors hover:bg-hover hover:text-text"
      >
        <span>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</span>
        <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
      </button>

      <p className="px-2 text-[11px] leading-snug text-faint">
        Clone Hackathon practice build. Independent clean-room project, not affiliated with Linear.
      </p>
    </aside>
    </>
  )
}
