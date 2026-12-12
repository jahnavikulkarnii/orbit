import { useEffect, useRef, useState } from 'react'
import { useDialogFocus } from '../useDialogFocus'
import { useIssues } from '../useIssues'
import { MEMBERS, PRIORITY_LABEL, STATUS_LABEL, STATUS_ORDER, type Label, type Priority, type Status } from '../types'
import { LabelPicker } from './Labels'

interface Props {
  initialStatus: Status
  onClose: () => void
}

export function NewIssueModal({ initialStatus, onClose }: Props) {
  const { dispatch } = useIssues()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<Status>(initialStatus)
  const [priority, setPriority] = useState<Priority>(0)
  const [labels, setLabels] = useState<Label[]>([])
  const [assignee, setAssignee] = useState<string | null>(null)
  const [error, setError] = useState('')
  const titleRef = useRef<HTMLInputElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  useDialogFocus(boxRef)

  useEffect(() => titleRef.current?.focus(), [])

  // Esc closes the modal from anywhere inside it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function submit() {
    if (!title.trim()) {
      setError('Title is required')
      titleRef.current?.focus()
      return
    }
    dispatch({ type: 'create', title, description, status, priority, labels, assignee })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-start justify-center bg-black/50 px-4 pt-[12vh]" onMouseDown={onClose}>
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-issue-heading"
        className="animate-pop w-full max-w-xl rounded-xl border border-border bg-panel shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit()
        }}
      >
        <div className="flex items-center justify-between px-4 pt-3">
          <h2 id="new-issue-heading" className="text-[12px] text-muted">Interstellar › New issue</h2>
          <button onClick={onClose} aria-label="Close" className="rounded px-1.5 text-muted hover:bg-hover hover:text-text">✕</button>
        </div>

        <div className="px-4 pt-2">
          <input
            ref={titleRef}
            value={title}
            onChange={(e) => { setTitle(e.target.value); if (error) setError('') }}
            placeholder="Issue title"
            aria-invalid={!!error}
            aria-describedby={error ? 'title-error' : undefined}
            className="w-full bg-transparent text-[17px] font-medium outline-none focus-visible:outline-none placeholder:text-faint"
            maxLength={200}
          />
          {error && <p id="title-error" role="alert" className="mt-1 text-[12px] text-red-400">{error}</p>}
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add description…"
            rows={4}
            className="mt-2 w-full resize-none bg-transparent text-muted outline-none focus-visible:outline-none placeholder:text-faint"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 px-4 pb-3">
          <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as Status)} className="rounded-md border border-border bg-raised px-2 py-1 text-[12px]">
            {STATUS_ORDER.map((s) => (<option key={s} value={s}>{STATUS_LABEL[s]}</option>))}
          </select>
          <select aria-label="Priority" value={priority} onChange={(e) => setPriority(Number(e.target.value) as Priority)} className="rounded-md border border-border bg-raised px-2 py-1 text-[12px]">
            {([0, 1, 2, 3, 4] as Priority[]).map((p) => (<option key={p} value={p}>{PRIORITY_LABEL[p]}</option>))}
          </select>
          <select aria-label="Assignee" value={assignee ?? ''} onChange={(e) => setAssignee(e.target.value || null)} className="rounded-md border border-border bg-raised px-2 py-1 text-[12px]">
            <option value="">Unassigned</option>
            {MEMBERS.map((m) => (<option key={m.id} value={m.id}>{m.name}</option>))}
          </select>
          <LabelPicker value={labels} onChange={setLabels} />
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border px-4 py-3">
          <span className="hidden text-[11px] text-faint sm:inline">Ctrl/⌘ + Enter to create</span>
          <button onClick={submit} className="rounded-md bg-accent px-3 py-1.5 font-medium text-white transition-opacity hover:opacity-90">
            Create issue
          </button>
        </div>
      </div>
    </div>
  )
}
