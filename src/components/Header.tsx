import { forwardRef } from 'react'
import { PRIORITY_LABEL, type Priority } from '../types'

interface Props {
  title: string
  count: number
  query: string
  onQuery: (q: string) => void
  priority: Priority | 'any'
  onPriority: (p: Priority | 'any') => void
  onOpenPalette: () => void
  layout: 'list' | 'board'
  onLayout: (l: 'list' | 'board') => void
}

// Top bar of the main area: view title, live search, priority filter, command palette button.
export const Header = forwardRef<HTMLInputElement, Props>(function Header(
  { title, count, query, onQuery, priority, onPriority, onOpenPalette, layout, onLayout },
  searchRef,
) {
  return (
    <header className="flex h-11 shrink-0 items-center gap-2 border-b border-border px-4">
      <h1 className="font-medium">{title}</h1>
      <span className="text-muted">{count}</span>

      <div role="group" aria-label="Layout" className="ml-3 flex rounded-md border border-border bg-raised p-0.5 text-[12px]">
        {(['list', 'board'] as const).map((l) => (
          <button
            key={l}
            onClick={() => onLayout(l)}
            aria-pressed={layout === l}
            className={`rounded px-2 py-0.5 capitalize ${layout === l ? 'bg-hover text-text' : 'text-muted hover:text-text'}`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-2">
        <div className="relative">
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                onQuery('')
                e.currentTarget.blur()
              }
            }}
            placeholder="Search issues"
            aria-label="Search issues"
            className="h-7 w-44 rounded-md border border-border bg-raised pl-2 pr-7 text-[12px] outline-none placeholder:text-faint focus:border-accent sm:w-56"
          />
          <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-faint">/</kbd>
        </div>

        <select
          aria-label="Filter by priority"
          value={priority}
          onChange={(e) => onPriority(e.target.value === 'any' ? 'any' : (Number(e.target.value) as Priority))}
          className="h-7 rounded-md border border-border bg-raised px-2 text-[12px]"
        >
          <option value="any">Any priority</option>
          {([1, 2, 3, 4, 0] as Priority[]).map((p) => (<option key={p} value={p}>{PRIORITY_LABEL[p]}</option>))}
        </select>

        <button
          onClick={onOpenPalette}
          className="hidden h-7 items-center gap-1 rounded-md border border-border bg-raised px-2 text-[12px] text-muted hover:text-text sm:flex"
          aria-label="Open command palette"
        >
          <kbd>Ctrl</kbd>
          <kbd>K</kbd>
        </button>
      </div>
    </header>
  )
})
