import { useIssues } from '../useIssues'
import { PRIORITY_LABEL, STATUS_LABEL, STATUS_ORDER, type Issue, type Priority, type Status } from '../types'
import { PriorityIcon, StatusIcon } from './Icons'
import { LabelChips } from './Labels'
import { Avatar } from './Avatar'

function formatDate(ms: number) {
  return new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

// One issue line. Priority and status are real <select>s layered under their icons,
// so they work with mouse, keyboard and screen readers without a custom menu.
interface Props {
  issue: Issue
  selected?: boolean
  onOpen?: (id: string) => void
  onDeleted?: (id: string) => void
}

export function IssueRow({ issue, selected, onOpen, onDeleted }: Props) {
  const { dispatch } = useIssues()

  return (
    <li
      data-issue-id={issue.id}
      aria-selected={selected}
      className={`group flex h-10 items-center gap-3 border-b border-border/60 px-4 transition-colors hover:bg-hover/60 ${selected ? 'bg-hover shadow-[inset_2px_0_0_var(--color-accent)]' : ''}`}
    >
      <label className="relative grid h-6 w-6 shrink-0 place-items-center rounded hover:bg-hover" title={`Priority: ${PRIORITY_LABEL[issue.priority]}`}>
        <PriorityIcon priority={issue.priority} />
        <select
          aria-label={`Priority for ${issue.id}`}
          className="absolute inset-0 cursor-pointer opacity-0"
          value={issue.priority}
          onChange={(e) => dispatch({ type: 'update', id: issue.id, changes: { priority: Number(e.target.value) as Priority } })}
        >
          {([1, 2, 3, 4, 0] as Priority[]).map((p) => (<option key={p} value={p}>{PRIORITY_LABEL[p]}</option>))}
        </select>
      </label>

      <span className="w-14 shrink-0 text-muted tabular-nums">{issue.id}</span>

      <label className="relative grid h-6 w-6 shrink-0 place-items-center rounded hover:bg-hover" title={`Status: ${STATUS_LABEL[issue.status]}`}>
        <StatusIcon status={issue.status} />
        <select
          aria-label={`Status for ${issue.id}`}
          className="absolute inset-0 cursor-pointer opacity-0"
          value={issue.status}
          onChange={(e) => dispatch({ type: 'update', id: issue.id, changes: { status: e.target.value as Status } })}
        >
          {STATUS_ORDER.map((s) => (<option key={s} value={s}>{STATUS_LABEL[s]}</option>))}
        </select>
      </label>

      <button
        data-open-issue
        onClick={() => onOpen?.(issue.id)}
        className={`min-w-0 flex-1 truncate text-left ${issue.status === 'done' || issue.status === 'canceled' ? 'text-muted' : ''}`}
      >
        {issue.title}
      </button>

      <LabelChips labels={issue.labels} className="hidden md:flex" />

      <Avatar id={issue.assignee} />

      <span className="hidden shrink-0 text-[12px] text-faint sm:inline">{formatDate(issue.createdAt)}</span>

      <button
        onClick={() => { dispatch({ type: 'delete', id: issue.id }); onDeleted?.(issue.id) }}
        aria-label={`Delete ${issue.id}`}
        className="shrink-0 rounded px-1.5 text-faint opacity-0 transition-opacity hover:bg-hover hover:text-text focus-visible:opacity-100 group-hover:opacity-100"
      >
        ✕
      </button>
    </li>
  )
}
