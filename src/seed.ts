import type { Issue } from './types'

const now = Date.now()
const hour = 3_600_000

// Starter data shown on first visit, so the app never opens empty-handed.
export const SEED_ISSUES: Issue[] = [
  { id: 'ORB-1', title: 'Set up design tokens and dark theme', description: 'Colours, radii and type scale live in index.css under @theme.', status: 'done', priority: 3, labels: ['design', 'docs'], assignee: 'jk', createdAt: now - 72 * hour, updatedAt: now - 60 * hour },
  { id: 'ORB-2', title: 'Build sidebar with workspace and views', description: '', status: 'done', priority: 3, labels: ['design'], assignee: 'jk', createdAt: now - 70 * hour, updatedAt: now - 50 * hour },
  { id: 'ORB-3', title: 'Issue list grouped by status', description: 'Groups collapse, counts update live.', status: 'in_progress', priority: 2, labels: ['feature'], assignee: 'am', createdAt: now - 48 * hour, updatedAt: now - 2 * hour },
  { id: 'ORB-4', title: 'Create-issue modal with validation', description: 'Title is required; Ctrl+Enter submits.', status: 'in_progress', priority: 1, labels: ['bug'], assignee: 'mi', createdAt: now - 40 * hour, updatedAt: now - 1 * hour },
  { id: 'ORB-5', title: 'Command palette (Ctrl/Cmd + K)', description: '', status: 'todo', priority: 2, labels: ['feature'], assignee: 'jk', createdAt: now - 30 * hour, updatedAt: now - 30 * hour },
  { id: 'ORB-6', title: 'Kanban board view with drag and drop', description: '', status: 'todo', priority: 3, labels: ['feature'], assignee: 'rd', createdAt: now - 26 * hour, updatedAt: now - 26 * hour },
  { id: 'ORB-7', title: 'Undo last change (Ctrl/Cmd + Z)', description: '', status: 'backlog', priority: 3, labels: ['improvement'], assignee: null, createdAt: now - 20 * hour, updatedAt: now - 20 * hour },
  { id: 'ORB-8', title: 'Mobile layout: collapse sidebar into a drawer', description: '', status: 'backlog', priority: 4, labels: ['design', 'improvement'], assignee: 'mi', createdAt: now - 10 * hour, updatedAt: now - 10 * hour },
]
