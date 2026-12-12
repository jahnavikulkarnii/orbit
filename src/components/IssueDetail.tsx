import { useEffect, useRef, useState } from 'react'
import { useIssues } from '../useIssues'
import { issueElement, useDialogFocus } from '../useDialogFocus'
import { MEMBERS, PRIORITY_LABEL, STATUS_LABEL, STATUS_ORDER, type Issue, type Priority, type Status } from '../types'
import { LabelPicker } from './Labels'
import { Avatar } from './Avatar'

interface Props {
  issue: Issue
  onClose: () => void
  onDeleted: (id: string) => void
  onCopyLink: (id: string) => void
}

function formatDateTime(ms: number) {
  return new Date(ms).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

// Side panel for one issue. Title and description save when you leave the field.
export function IssueDetail({ issue, onClose, onDeleted, onCopyLink }: Props) {
  const { dispatch } = useIssues()
  // Drafts exist only while a field is being edited; otherwise the saved issue is shown,
  // so undo and other changes always appear immediately.
  const [titleDraft, setTitleDraft] = useState<string | null>(null)
  const [descDraft, setDescDraft] = useState<string | null>(null)
  const [error, setError] = useState('')
  const closeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  // Not modal, so no trap; on close, focus goes to this issue's row or card (even after J/K).
  // If the issue was deleted, fall back to the first issue on screen so focus isn't lost.
  useDialogFocus(panelRef, { trap: false, returnTo: () => issueElement(issue.id) ?? document.querySelector<HTMLElement>('[data-open-issue], article[data-issue-id]') })
  const title = titleDraft ?? issue.title
  const description = descDraft ?? issue.description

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
    if (titleDraft === null) return
    const t = titleDraft.trim()
    setTitleDraft(null)
    if (!t) { setError('Title cannot be empty'); return }
    setError('')
    if (t !== issue.title) dispatch({ type: 'update', id: issue.id, changes: { title: t } })
  }

  function saveDescription() {
    if (descDraft === null) return
    const d = descDraft.trim()
    setDescDraft(null)
    if (d !== issue.description) dispatch({ type: 'update', id: issue.id, changes: { description: d } })
  }

  return (
    <aside
      ref={panelRef}
      aria-label={`Issue ${issue.id}`}
      className="animate-pop fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l border-border bg-panel shadow-2xl lg:static lg:z-auto lg:w-[400px] lg:shadow-none"
    >
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-border px-4">
        <span className="text-muted">{issue.id}</span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onCopyLink(issue.id)}
            aria-label={`Copy link to ${issue.id}`}
            className="rounded px-1.5 text-[12px] text-muted hover:bg-hover hover:text-text"
          >
            Copy link
          </button>
          <button ref={closeRef} onClick={onClose} aria-label="Close issue panel" className="rounded px-1.5 text-muted hover:bg-hover hover:text-text">✕</button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <label className="sr-only" htmlFor="detail-title">Title</label>
        <textarea
          id="detail-title"
          rows={2}
          value={title}
          onChange={(e) => setTitleDraft(e.target.value.replace(/\n/g, ''))}
          onBlur={saveTitle}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() }
            if (e.key === 'Escape') {
              // Cancel: drop the draft first, blur after React re-renders so nothing is saved.
              const el = e.currentTarget
              setTitleDraft(null)
              setError('')
              requestAnimationFrame(() => el.blur())
            }
          }}
          maxLength={200}
          aria-invalid={!!error}
          className="w-full resize-none rounded bg-transparent text-[17px] font-medium leading-snug outline-none focus:bg-raised"
        />
        {error && <p role="alert" className="mt-1 text-[12px] text-red-400">{error}</p>}

        <label className="sr-only" htmlFor="detail-desc">Description</label>
        <textarea
          id="detail-desc"
          value={description}
          onChange={(e) => setDescDraft(e.target.value)}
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
          <dt className="text-faint">Assignee</dt>
          <dd className="flex items-center gap-2">
            <Avatar id={issue.assignee} />
            <select aria-label="Assignee" value={issue.assignee ?? ''} onChange={(e) => dispatch({ type: 'update', id: issue.id, changes: { assignee: e.target.value || null } })} className="rounded-md border border-border bg-raised px-2 py-1">
              <option value="">Unassigned</option>
              {MEMBERS.map((m) => (<option key={m.id} value={m.id}>{m.name}</option>))}
            </select>
          </dd>
          <dt className="self-start pt-0.5 text-faint">Labels</dt>
          <dd>
            <LabelPicker value={issue.labels} onChange={(labels) => dispatch({ type: 'update', id: issue.id, changes: { labels } })} />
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
