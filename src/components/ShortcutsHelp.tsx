import { useEffect, useRef } from 'react'
import { useDialogFocus } from '../useDialogFocus'

const SHORTCUTS: [string, string][] = [
  ['Ctrl/⌘ + K', 'Command palette'],
  ['C', 'New issue'],
  ['/', 'Search issues'],
  ['?', 'Show this help'],
  ['Ctrl/⌘ + Enter', 'Create issue (in the form)'],
  ['Esc', 'Close dialog / clear search'],
]

export function ShortcutsHelp({ onClose, extra = [] }: { onClose: () => void; extra?: [string, string][] }) {
  const boxRef = useRef<HTMLDivElement>(null)
  useDialogFocus(boxRef)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 px-4" onMouseDown={onClose}>
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-heading"
        className="animate-pop w-full max-w-md rounded-xl border border-border bg-panel p-4 shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 id="shortcuts-heading" className="font-medium">Keyboard shortcuts</h2>
          <button onClick={onClose} autoFocus aria-label="Close" className="rounded px-1.5 text-muted hover:bg-hover hover:text-text">✕</button>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
          {[...SHORTCUTS, ...extra].map(([k, v]) => (
            <div key={k} className="contents">
              <dt><kbd className="rounded border border-border bg-raised px-1.5 py-0.5 text-[11px]">{k}</kbd></dt>
              <dd className="text-muted">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
