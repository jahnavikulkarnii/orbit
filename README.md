# Orbit · issue tracker

A clean-room, Linear-style issue tracker built from scratch in React + TypeScript as practice for **Clone Hackathon 2026** (haX.baby) · Team Interstellar.

> Educational build. Independent project, not affiliated with or endorsed by Linear. No code, styles or assets were copied from any product.

**Live:** https://jahnavikulkarnii.github.io/orbit/

## Features

### Milestone 1 (done)
- Issue list grouped by status (In Progress, Todo, Backlog, Done, Canceled), with collapsible groups and live counts
- Views: All issues, Active, Backlog
- Create issues from a modal: required-title validation, status and priority, `Ctrl/⌘ + Enter` to submit, `Esc` to close
- Change priority and status inline; delete on hover
- Data saved in `localStorage` and restored on reload (falls back safely if storage is blocked or corrupted)
- Design tokens (colours, fonts) in one place, visible keyboard focus rings, reduced-motion support

### Coming next
- Command palette (`Ctrl/⌘ + K`)
- Kanban board view with drag and drop
- Search and filters
- Undo (`Ctrl/⌘ + Z`)
- Issue detail panel
- Mobile layout with a slide-out sidebar

## Keyboard shortcuts
| Key | Action |
|---|---|
| `C` | New issue |
| `Ctrl/⌘ + Enter` | Create issue (inside the modal) |
| `Esc` | Close modal |

## Tech stack
React 19 · TypeScript · Vite · Tailwind CSS v4 · `useReducer` + Context for state · `localStorage` for persistence · GitHub Actions → GitHub Pages

## Project structure
```
src/
  types.ts            Issue, Status, Priority types and labels
  store.tsx           Reducer (create/update/delete), context, localStorage save/load
  seed.ts             Starter issues for the first visit
  App.tsx             Layout, view filtering, global shortcuts
  components/
    Sidebar.tsx       Workspace, New issue button, views
    IssueList.tsx     Grouped list, collapsible groups, empty state
    IssueRow.tsx      One issue: priority, id, status, title, date
    NewIssueModal.tsx Create form with validation
    Icons.tsx         Status and priority icons drawn as SVG
```

## Run locally
```bash
npm install
npm run dev
```

## AI disclosure
Built with help from Claude (Anthropic) as a coding assistant. I reviewed, tested and can explain every file.
