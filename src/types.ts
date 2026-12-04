export type Status = 'backlog' | 'todo' | 'in_progress' | 'done' | 'canceled'
export type Priority = 0 | 1 | 2 | 3 | 4 // 0 none, 1 urgent, 2 high, 3 medium, 4 low

export interface Issue {
  id: string // e.g. "ORB-12"
  title: string
  description: string
  status: Status
  priority: Priority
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
