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
}

export function Sidebar({ view, onView, onNewIssue, counts }: Props) {
  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-border bg-panel px-3 py-3">
      <div className="mb-4 flex items-center gap-2 px-2">
        <div className="grid h-6 w-6 place-items-center rounded-md bg-accent text-[11px] font-semibold text-white">IN</div>
        <span className="font-medium">Interstellar</span>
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
            onClick={() => onView(v.id)}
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

      <p className="mt-auto px-2 text-[11px] leading-snug text-faint">
        Clone Hackathon practice build. Independent clean-room project, not affiliated with Linear.
      </p>
    </aside>
  )
}
