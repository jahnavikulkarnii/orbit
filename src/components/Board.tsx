import { useState } from 'react'
import { useIssues } from '../useIssues'
import { STATUS_LABEL, type Issue, type Status } from '../types'
import { PriorityIcon, StatusIcon } from './Icons'
import { LabelChips } from './Labels'
import { Avatar } from './Avatar'

const COLUMNS: Status[] = ['backlog', 'todo', 'in_progress', 'done', 'canceled']

interface Props {
  issues: Issue[]
  onNewIssue: (status?: Status) => void
  onOpen?: (id: string) => void
}

// Kanban board. Drag a card to another column to change its status.
// Keyboard alternative: focus a card and press [ or ] to move it left or right; Enter or Space opens it.
export function Board({ issues, onNewIssue, onOpen }: Props) {
  const { dispatch } = useIssues()
  const [dragId, setDragId] = useState<string | null>(null)
  const [overColumn, setOverColumn] = useState<Status | null>(null)

  function move(id: string, status: Status) {
    dispatch({ type: 'update', id, changes: { status } })
  }

  function onCardKey(e: React.KeyboardEvent, issue: Issue) {
    const idx = COLUMNS.indexOf(issue.status)
    if (e.key === '[' && idx > 0) move(issue.id, COLUMNS[idx - 1])
    else if (e.key === ']' && idx < COLUMNS.length - 1) move(issue.id, COLUMNS[idx + 1])
    else if ((e.key === 'Enter' || e.key === ' ') && onOpen) {
      // preventDefault stops the same key press from also "clicking" the panel's close
      // button, which gets focus as soon as the panel opens.
      e.preventDefault()
      onOpen(issue.id)
    }
  }

  return (
    <div className="flex flex-1 gap-3 overflow-x-auto p-3">
      {COLUMNS.map((status) => {
        const cards = issues.filter((i) => i.status === status)
        const isOver = overColumn === status && dragId !== null
        return (
          <section
            key={status}
            aria-label={`${STATUS_LABEL[status]} column`}
            onDragOver={(e) => { e.preventDefault(); setOverColumn(status) }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOverColumn(null) }}
            onDrop={(e) => {
              e.preventDefault()
              const id = e.dataTransfer.getData('text/plain')
              if (id) move(id, status)
              setDragId(null)
              setOverColumn(null)
            }}
            className={`flex w-72 shrink-0 flex-col rounded-lg border transition-colors ${isOver ? 'border-accent bg-accent-soft' : 'border-transparent bg-panel'}`}
          >
            <div className="flex h-10 items-center gap-2 px-3">
              <StatusIcon status={status} />
              <span className="font-medium">{STATUS_LABEL[status]}</span>
              <span className="text-muted">{cards.length}</span>
              <button onClick={() => onNewIssue(status)} aria-label={`New issue in ${STATUS_LABEL[status]}`} className="ml-auto rounded px-1.5 text-muted hover:bg-hover hover:text-text">+</button>
            </div>
            <ul className="flex min-h-24 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
              {cards.map((issue) => (
                <li key={issue.id}>
                  <article
                    data-issue-id={issue.id}
                    draggable
                    tabIndex={0}
                    aria-label={`${issue.id} ${issue.title}. Press [ or ] to move between columns.`}
                    onDragStart={(e) => { e.dataTransfer.setData('text/plain', issue.id); e.dataTransfer.effectAllowed = 'move'; setDragId(issue.id) }}
                    onDragEnd={() => { setDragId(null); setOverColumn(null) }}
                    onKeyDown={(e) => onCardKey(e, issue)}
                    onClick={() => onOpen?.(issue.id)}
                    className={`cursor-grab rounded-md border border-border bg-raised p-3 transition-[opacity,transform] hover:border-faint active:cursor-grabbing ${dragId === issue.id ? 'opacity-40' : ''}`}
                  >
                    <div className="mb-1.5 flex items-center justify-between text-[12px] text-muted">
                      <span>{issue.id}</span>
                      <span className="flex items-center gap-1.5">
                        <PriorityIcon priority={issue.priority} />
                        <Avatar id={issue.assignee} size={18} />
                      </span>
                    </div>
                    <p className={`leading-snug ${status === 'done' || status === 'canceled' ? 'text-muted' : ''}`}>{issue.title}</p>
                    <LabelChips labels={issue.labels} className="mt-2 flex-wrap" />
                  </article>
                </li>
              ))}
              {cards.length === 0 && (
                <li className="grid flex-1 place-items-center rounded-md border border-dashed border-border py-6 text-[12px] text-faint">Drop issues here</li>
              )}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
