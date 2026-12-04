# Orbit · issue tracker

A clean-room, Linear-style issue tracker built from scratch in React + TypeScript as practice for **Clone Hackathon 2026** (haX.baby) · Team Interstellar.

> Educational build. Independent project, not affiliated with or endorsed by Linear. No code, styles or assets were copied from any product; every icon is drawn in SVG by hand.

**Live:** https://jahnavikulkarnii.github.io/orbit/

## Features

**Issues**
- List grouped by status (In Progress, Todo, Backlog, Done, Canceled), collapsible groups, live counts
- Kanban board: drag cards between columns, or focus a card and press `[` / `]`
- Create from a modal with required-title validation; `Ctrl/⌘ + Enter` to submit
- Detail panel: edit title (empty titles rejected) and description, status, priority, timestamps, delete
- Undo every change with `Ctrl/⌘ + Z` (50 steps), plus an Undo button on the delete toast

**Finding things**
- Command palette (`Ctrl/⌘ + K`): grouped commands, jump to any issue, arrow keys + Enter
- Instant search across title, ID and description (`/` to focus, `Esc` to clear)
- Priority filter and views (All, Active, Backlog), with a clear "no results" state

**Quality**
- Data saved in `localStorage` and restored on reload; falls back safely if storage is blocked or corrupted
- Light and dark themes from one set of design tokens; follows the system setting until you choose
- Responsive down to 390px: the sidebar becomes a slide-out drawer, the detail panel goes full width
- Keyboard-first: visible focus rings, `aria` labels on every control, `role="dialog"` modals, screen-reader status toasts
- Respects `prefers-reduced-motion`
- "Reset demo data" command for a clean start

## Keyboard shortcuts
| Key | Action |
|---|---|
| `Ctrl/⌘ + K` | Command palette |
| `C` | New issue |
| `/` | Search issues |
| `J` / `K` or `↓` / `↑` | Move through issues |
| `Enter` | Open selected issue |
| `Ctrl/⌘ + Z` | Undo last change |
| `Ctrl/⌘ + B` | Switch list / board |
| `[` / `]` | Move focused board card left / right |
| `?` | Keyboard shortcuts |
| `Esc` | Close dialog / clear search |

## How it works
- **State:** one `useReducer` store (`src/store.tsx`). Every change (create, update, delete, reset) goes through a pure `apply()` function. Before each change the reducer saves a snapshot, so undo is just "pop the last snapshot".
- **Persistence:** issues are written to `localStorage` after every change; the undo history stays in memory.
- **Design tokens:** colours and fonts live in `src/index.css` under `@theme`; the light theme overrides the same variables, so components never hard-code colours.
- **Deploy:** GitHub Actions builds with Vite and publishes to GitHub Pages on every push to `main`.

## Tech stack
React 19 · TypeScript · Vite · Tailwind CSS v4 · GitHub Actions → GitHub Pages. No UI library, no state library.

## Project structure
```
src/
  types.ts              Issue, Status, Priority types and labels
  store.tsx             Reducer, undo history, localStorage save/load
  seed.ts               Starter issues for the first visit
  App.tsx               Layout, filtering, global shortcuts, theme
  components/
    Sidebar.tsx         Workspace, views, theme toggle; drawer on mobile
    Header.tsx          View title, list/board switch, search, priority filter
    IssueList.tsx       Grouped list, collapsible groups, empty states
    IssueRow.tsx        One issue row with inline priority and status
    Board.tsx           Kanban columns, drag and drop, keyboard moves
    IssueDetail.tsx     Side panel to edit one issue
    NewIssueModal.tsx   Create form with validation
    CommandPalette.tsx  Ctrl/⌘+K palette with keyboard navigation
    ShortcutsHelp.tsx   Keyboard shortcut reference
    Toast.tsx           Bottom notification with optional Undo
    Icons.tsx           Status and priority icons drawn as SVG
```

## Run locally
```bash
npm install
npm run dev
```

## Build history
1. Issue list, create modal, local persistence
2. Command palette, search, priority filter, shortcuts help
3. Kanban board with drag and drop
4. Undo, toast, issue detail panel, keyboard navigation
5. Mobile layout, light theme, reset demo data

## AI disclosure
Built with help from Claude (Anthropic) as a coding assistant. I reviewed, tested and can explain every file.
