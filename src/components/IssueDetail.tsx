import { useEffect, useRef, useState } from 'react'
import { useIssues } from '../store'
import { PRIORITY_LABEL, STATUS_LABEL, STATUS_ORDER, type Issue, type Priority, type Status } from '../types'

interface Props {
  issue: Issue
  onClose: () => void
  onDeleted: (id: string) => void
}

function formatDateTime(ms: number) {
  return new Date(ms).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

// Side panel for one issue. Title and description save when you leave the field.
export function IssueDetail({ issue, onClose, onDeleted }: Props) {
  const { dispatch } = useIssues()
  const [title, setTitle] = useState(issue.title)
  const [description, setDescription] = useState(issue.description)
  const [error, setError] = useState('')
  const closeRef = useRef<HTMLButtonElement>(null)

  // Show fresh values when another issue is opened, or after undo.
  useEffect(() => { setTitle(issue.title); setDescription(issue.description); setError('') }, [issue.id, issue.title, issue.description])
  useEffect(() => closeRef.current?.focus(), [issue.id])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (e.key === 'Escape' && el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function saveTitle() {
    const t = title.trim()
    if (!t) { setError('Title cannot be empty'); setTitle(issue.title); return }
    setError('')
    if (t !== issue.title) dispatch({ type: 'update', id: issue.id, changes: { title: t } })
  }

  function saveDescription() {
    if (description.trim() !== issue.description) dispatch({ type: 'update', id: issue.id, changes: { description: description.trim() } })
  }

  return (
    <aside
      aria-label={`Issue ${issue.id}`}
      className="animate-pop fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-border bg-panel shadow-2xl lg:static lg:z-auto lg:w-[400px] lg:shadow-none"
    >
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-border px-4">
        <span className="text-muted">{issue.id}</span>
        <button ref={closeRef} onClick={onClose} aria-label="Close issue panel" className="rounded px-1.5 text-muted hover:bg-hover hover:text-text">✕</button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <label className="sr-only" htmlFor="detail-title">Title</label>
        <input
          id="detail-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={saveTitle}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur()
            if (e.key === 'Escape') { setTitle(issue.title); e.currentTarget.blur() }
          }}
          maxLength={200}
          aria-invalid={!!error}
          className="w-full rounded bg-transparent text-[17px] font-medium outline-none focus:bg-raised"
        />
        {error && <p role="alert" className="mt-1 text-[12px] text-red-400">{error}</p>}

        <label className="sr-only" htmlFor="detail-desc">Description</label>
        <textarea
          id="detail-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onBlur={saveDescription}
          placeholder="Add a description…"
          rows={6}
          className="mt-3 w-full resize-y rounded bg-transparent text-muted outline-none placeholder:text-faint focus:bg-raised"
        />

        <dl className="mt-6 grid grid-cols-[90px_1fr] items-center gap-y-3 text-[12px]">
          <dt className="text-faint">Status</dt>
          <dd>
            <select aria-label="Status" value={issue.status} onChange={(e) => dispatch({ type: 'update', id: issue.id, changes: { status: e.target.value as Status } })} className="rounded-md border border-border bg-raised px-2 py-1">
              {STATUS_ORDER.map((s) => (<option key={s} value={s}>{STATUS_LABEL[s]}</option>))}
            </select>
          </dd>
          <dt className="text-faint">Priority</dt>
          <dd>
            <select aria-label="Priority" value={issue.priority} onChange={(e) => dispatch({ type: 'update', id: issue.id, changes: { priority: Number(e.target.value) as Priority } })} className="rounded-md border border-border bg-raised px-2 py-1">
              {([1, 2, 3, 4, 0] as Priority[]).map((p) => (<option key={p} value={p}>{PRIORITY_LABEL[p]}</option>))}
            </select>
          </dd>
          <dt className="text-faint">Created</dt>
          <dd className="text-muted">{formatDateTime(issue.createdAt)}</dd>
          <dt className="text-faint">Updated</dt>
          <dd className="text-muted">{formatDateTime(issue.updatedAt)}</dd>
        </dl>
      </div>

      <div className="border-t border-border p-4">
        <button
          onClick={() => { dispatch({ type: 'delete', id: issue.id }); onDeleted(issue.id) }}
          className="rounded-md border border-border px-3 py-1.5 text-red-400 hover:bg-hover"
        >
          Delete issue
        </button>
      </div>
    </aside>
  )
}
