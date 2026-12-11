import { useEffect, useMemo, useRef, useState } from 'react'
import { useDialogFocus } from '../useDialogFocus'

export interface Command {
  id: string
  label: string
  section: string
  hint?: string
  run: () => void
}

interface Props {
  commands: Command[]
  onClose: () => void
}

// Ctrl/Cmd + K palette: type to filter, arrows to move, Enter to run, Esc to close.
export function CommandPalette({ commands, onClose }: Props) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  useDialogFocus(boxRef)

  useEffect(() => inputRef.current?.focus(), [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return commands
    return commands.filter((c) => c.label.toLowerCase().includes(q) || c.section.toLowerCase().includes(q))
  }, [commands, query])

  // Keep the highlighted row visible.
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  function run(cmd: Command | undefined) {
    if (!cmd) return
    onClose()
    cmd.run()
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      run(results[active])
    } else if (e.key === 'Escape') {
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[14vh]" onMouseDown={onClose}>
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="animate-pop w-full max-w-lg overflow-hidden rounded-xl border border-border bg-panel shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0) }}
          placeholder="Type a command or search issues…"
          aria-label="Command"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={results[active] ? `cmd-${results[active].id}` : undefined}
          className="w-full border-b border-border bg-transparent px-4 py-3 text-[14px] outline-none focus-visible:outline-none placeholder:text-faint"
        />
        <ul id="palette-list" ref={listRef} role="listbox" className="max-h-80 overflow-y-auto py-1">
          {results.length === 0 && <li className="px-4 py-6 text-center text-muted">No matching commands</li>}
          {results.map((cmd, i) => {
            const header = i === 0 || results[i - 1].section !== cmd.section ? cmd.section : null
            return (
              <li key={cmd.id}>
                {header && <p className="px-4 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wide text-faint">{header}</p>}
                <div
                  id={`cmd-${cmd.id}`}
                  role="option"
                  aria-selected={i === active}
                  data-index={i}
                  onMouseMove={() => setActive(i)}
                  onClick={() => run(cmd)}
                  className={`mx-1 flex cursor-pointer items-center justify-between rounded-md px-3 py-2 ${i === active ? 'bg-hover text-text' : 'text-muted'}`}
                >
                  <span className="truncate">{cmd.label}</span>
                  {cmd.hint && <kbd className="ml-3 shrink-0 text-[11px] text-faint">{cmd.hint}</kbd>}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
