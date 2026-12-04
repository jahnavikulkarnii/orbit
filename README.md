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

### Milestone 2 (done)
- Command palette (`Ctrl/⌘ + K`): filter commands as you type, arrow keys + Enter to run, grouped sections
- Instant search across title, ID and description (`/` to focus, `Esc` to clear)
- Priority filter, with a dedicated "no results" state and one-click clear
- Keyboard shortcuts help (`?`)

### Milestone 3 (done)
- Kanban board view (`Ctrl/⌘ + B` toggles list / board, choice remembered)
- Drag cards between columns to change status, with a highlighted drop target
- Keyboard alternative to dragging: focus a card and press `[` or `]`
- Empty columns show a drop hint

### Milestone 4 (done)
- Undo (`Ctrl/⌘ + Z`) for every change, with a 50-step history kept in the reducer
- Toast after deleting an issue, with a one-click Undo button
- Issue detail panel: edit title (empty titles rejected) and description, change status and priority, see created/updated times, delete
- Keyboard navigation in the list: `J`/`K` or arrow keys to move, `Enter` to open
- Jump to any issue from the command palette

### Coming next
- Mobile layout with a slide-out sidebar

## Keyboard shortcuts
| Key | Action |
|---|---|
| `Ctrl/⌘ + K` | Command palette |
| `C` | New issue |
| `/` | Search issues |
| `?` | Keyboard shortcuts |
| `Ctrl/⌘ + B` | Switch list / board |
| `[` / `]` | Move focused board card left / right |
| `Ctrl/⌘ + Z` | Undo last change |
| `J` / `K` or `↓` / `↑` | Move through issues |
| `Enter` | Open selected issue |
| `Ctrl/⌘ + Enter` | Create issue (inside the modal) |
| `Esc` | Close modal |

## Tech stack
React 19 · TypeScript · Vite · Tailwind CSS v4 · `useReducer` + Context for state · `localStorage` for persistence · GitHub Actions → GitHub Pages

## Project structure
```
src/
  types.ts            Issue, Status, Priority types and labels
  store.tsx           Reducer (create/update/delete/undo), undo history, localStorage save/load
  seed.ts             Starter issues for the first visit
  App.tsx             Layout, view filtering, global shortcuts
  components/
    Sidebar.tsx       Workspace, New issue button, views
    Header.tsx        View title, search, priority filter
    Board.tsx         Kanban columns, drag and drop, keyboard moves
    CommandPalette.tsx  Ctrl/⌘+K palette with keyboard navigation
    IssueDetail.tsx   Side panel to edit one issue
    Toast.tsx         Bottom notification with optional Undo
    ShortcutsHelp.tsx Keyboard shortcut reference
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
