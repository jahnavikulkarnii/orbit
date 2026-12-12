export type Status = 'backlog' | 'todo' | 'in_progress' | 'done' | 'canceled'
export type Priority = 0 | 1 | 2 | 3 | 4 // 0 none, 1 urgent, 2 high, 3 medium, 4 low
export type Label = 'bug' | 'feature' | 'improvement' | 'design' | 'docs'

export interface Issue {
  id: string // e.g. "ORB-12"
  title: string
  description: string
  status: Status
  priority: Priority
  labels: Label[] // kept unique and in LABELS order
  assignee: string | null // a MEMBERS id, or null for unassigned
  createdAt: number
  updatedAt: number
}

export const STATUS_ORDER: Status[] = ['in_progress', 'todo', 'backlog', 'done', 'canceled']

export const STATUS_LABEL: Record<Status, string> = {
  backlog: 'Backlog',
  todo: 'Todo',
  in_progress: 'In Progress',
  done: 'Done',
  canceled: 'Canceled',
}

export const PRIORITY_LABEL: Record<Priority, string> = {
  0: 'No priority',
  1: 'Urgent',
  2: 'High',
  3: 'Medium',
  4: 'Low',
}

// Fixed workspace labels, in the order they are shown everywhere.
export const LABELS: Label[] = ['bug', 'feature', 'improvement', 'design', 'docs']

export const LABEL_NAME: Record<Label, string> = {
  bug: 'Bug',
  feature: 'Feature',
  improvement: 'Improvement',
  design: 'Design',
  docs: 'Docs',
}

export interface Member {
  id: string
  name: string
}

// The demo workspace's team. Assignees are stored by id, so renaming someone
// here updates every issue at once.
export const MEMBERS: Member[] = [
  { id: 'jk', name: 'Jahnavi Kulkarni' },
  { id: 'am', name: 'Aarav Mehta' },
  { id: 'mi', name: 'Meera Iyer' },
  { id: 'rd', name: 'Rohan Das' },
]
