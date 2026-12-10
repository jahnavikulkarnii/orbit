import { forwardRef } from 'react'
import { LABEL_NAME, LABELS, PRIORITY_LABEL, type Label, type Priority } from '../types'
import { SORT_KEYS, SORT_NAME, type SortKey } from '../sort'

interface Props {
  title: string
  count: number
  query: string
  onQuery: (q: string) => void
  priority: Priority | 'any'
  onPriority: (p: Priority | 'any') => void
  label: Label | 'any'
  onLabel: (l: Label | 'any') => void
  sort: SortKey
  onSort: (s: SortKey) => void
  onOpenPalette: () => void
  layout: 'list' | 'board'
  onLayout: (l: 'list' | 'board') => void
  onOpenMenu: () => void
}

// Top bar of the main area: view title, live search, priority and label filters, sort order, command palette button.
export const Header = forwardRef<HTMLInputElement, Props>(function Header(
  { title, count, query, onQuery, priority, onPriority, label, onLabel, sort, onSort, onOpenPalette, layout, onLayout, onOpenMenu },
  searchRef,
) {
  return (
    <header className="flex min-h-11 shrink-0 flex-wrap items-center gap-2 border-b border-border px-3 py-1.5 sm:px-4">
      <button onClick={onOpenMenu} aria-label="Open menu" aria-controls="sidebar" className="-ml-1 rounded px-1.5 py-0.5 text-[16px] text-muted hover:bg-hover md:hidden">☰</button>
      <h1 className="font-medium">{title}</h1>
      <span className="text-muted">{count}</span>

      <div role="group" aria-label="Layout" className="ml-1 flex rounded-md sm:ml-3 border border-border bg-raised p-0.5 text-[12px]">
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

      <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-2">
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
            className="h-7 w-28 rounded-md border border-border bg-raised pl-2 pr-7 text-[12px] outline-none placeholder:text-faint focus:border-accent sm:w-56"
          />
          <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-faint">/</kbd>
        </div>

        <select
          aria-label="Filter by priority"
          value={priority}
          onChange={(e) => onPriority(e.target.value === 'any' ? 'any' : (Number(e.target.value) as Priority))}
          className="hidden h-7 rounded-md border border-border bg-raised px-2 text-[12px] sm:block"
        >
          <option value="any">Any priority</option>
          {([1, 2, 3, 4, 0] as Priority[]).map((p) => (<option key={p} value={p}>{PRIORITY_LABEL[p]}</option>))}
        </select>

        <select
          aria-label="Filter by label"
          value={label}
          onChange={(e) => onLabel(e.target.value as Label | 'any')}
          className="hidden h-7 rounded-md border border-border bg-raised px-2 text-[12px] sm:block"
        >
          <option value="any">Any label</option>
          {LABELS.map((l) => (<option key={l} value={l}>{LABEL_NAME[l]}</option>))}
        </select>

        <select
          aria-label="Sort issues"
          value={sort}
          onChange={(e) => onSort(e.target.value as SortKey)}
          className="hidden h-7 rounded-md border border-border bg-raised px-2 text-[12px] sm:block"
        >
          {SORT_KEYS.map((k) => (<option key={k} value={k}>Sort: {SORT_NAME[k]}</option>))}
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
