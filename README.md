# Orbit · issue tracker

[![Test and deploy](https://github.com/jahnavikulkarnii/orbit/actions/workflows/deploy.yml/badge.svg)](https://github.com/jahnavikulkarnii/orbit/actions/workflows/deploy.yml)

A clean-room, Linear-style issue tracker built from scratch in React + TypeScript as practice for **Clone Hackathon 2026** (haX.baby) · Team Interstellar.

> Educational build. Independent project, not affiliated with or endorsed by Linear. No code, styles or assets were copied from any product; every icon is drawn in SVG by hand.

**Live:** https://jahnavikulkarnii.github.io/orbit/

![Orbit demo: create an issue with C, switch to the board from the command palette, drag a card, undo](docs/demo.webp)

<sub>Create an issue with `C` → `Ctrl+K` "board" → drag a card → `Ctrl+Z` undo → `Ctrl+B` back to the list.</sub>

## Screenshots

| List + detail panel | Command palette |
|---|---|
| ![List view with an issue open in the detail panel](docs/list-detail.png) | ![Command palette with grouped commands](docs/command-palette.png) |
| **Board, dark theme** | **Board, light theme** |
| ![Kanban board in the dark theme](docs/board-dark.png) | ![Kanban board in the light theme](docs/board-light.png) |

**Mobile (390px):** compact list, slide-out sidebar, full-width detail panel

| | | |
|---|---|---|
| ![Issue list on a phone](docs/mobile-list.png) | ![Slide-out sidebar on a phone](docs/mobile-menu.png) | ![Issue detail panel on a phone](docs/mobile-detail.png) |

<sub>All media is recorded automatically from the real app by `scripts/capture.mjs` (see the *Update README media* workflow).</sub>

## Features

**Issues**
- List grouped by status (In Progress, Todo, Backlog, Done, Canceled), collapsible groups, live counts
- Kanban board: drag cards between columns, or focus a card and press `[` / `]`
- Create from a modal with required-title validation; `Ctrl/⌘ + Enter` to submit
- Detail panel: edit title (empty titles rejected) and description, status, priority, assignee, labels, timestamps, delete
- Assignees shown as initials avatars on rows and cards; assign in the panel, when creating, or from the palette ("Assign ORB-3 to Meera Iyer")
- Every issue has its own link (e.g. `#/issue/ORB-4`): open it directly, reload without losing it, use Back/Forward, or press **Copy link** in the panel
- Labels (Bug, Feature, Improvement, Design, Docs): toggle them in the detail panel or when creating; shown as coloured chips on rows and cards
- Undo every change with `Ctrl/⌘ + Z` (50 steps) and redo with `Ctrl/⌘ + Shift + Z` or `Ctrl + Y`, plus an Undo button on the delete toast

**Finding things**
- Command palette (`Ctrl/⌘ + K`): grouped commands, jump to any issue, arrow keys + Enter
- Instant search across title, ID and description (`/` to focus, `Esc` to clear)
- Priority and label filters (also from the palette: "Show label: Bug") and views (All, Active, Backlog), with a clear "no results" state
- Sort by priority, newest, recently updated or title, in both list and board; the choice is remembered

**Quality**
- Data saved in `localStorage` and restored on reload; falls back safely if storage is blocked or corrupted
- Light and dark themes from one set of design tokens; follows the system setting until you choose
- Responsive down to 390px: the sidebar becomes a slide-out drawer, the detail panel goes full width
- Keyboard-first: visible focus rings, `aria` labels on every control, `role="dialog"` modals, screen-reader status toasts
- Focus is never lost: closing a dialog or the issue panel returns focus to where you were, and Tab stays inside open dialogs
- Respects `prefers-reduced-motion`
- "Reset demo data" command for a clean start

## Keyboard shortcuts
| Key | Action |
|---|---|
| `Ctrl/⌘ + K` | Command palette |
| `C` | New issue |
| `/` | Search issues |
| `J` / `K` or `↓` / `↑` | Move through issues |
| `Enter` | Open selected issue (or the focused row / board card) |
| `Ctrl/⌘ + Z` | Undo last change |
| `Ctrl/⌘ + Shift + Z` or `Ctrl + Y` | Redo |
| `Ctrl/⌘ + B` | Switch list / board |
| `[` / `]` | Move focused board card left / right |
| `Enter` / `Space` | Open focused board card |
| `?` | Keyboard shortcuts |
| `Esc` | Close dialog / clear search |

## How it works
- **State:** one `useReducer` store (`src/reducer.ts`, provided by `src/store.tsx`). Every change (create, update, delete, reset) goes through a pure `apply()` function. Before each change the reducer saves a snapshot, so undo is just "pop the last snapshot". Undo pushes the current state onto a `future` stack for redo; any new change clears it, like a text editor.
- **Persistence:** issues are written to `localStorage` after every change; the undo history stays in memory. On load, `parseSaved()` checks every saved issue: broken JSON falls back to the demo data, invalid entries and duplicate ids are dropped, and the ID counter is moved past the highest existing id so a new issue can never reuse one.
- **Assignees:** issues store a team member's id, not their name, so renaming someone in `MEMBERS` updates every issue. Initials and avatar colours come from pure functions in `src/people.ts` (each teammate gets their own colour, and white initials meet 4.5:1 contrast). An unknown id, e.g. from old saved data, loads as unassigned instead of a broken avatar.
- **Labels:** a fixed set defined once in `src/types.ts`. `cleanLabels()` keeps each label once and in a fixed order, so the same set always looks and compares the same (re-picking the same labels adds no undo step). Data saved before labels existed loads with no labels. Label colours are design tokens in `index.css`.
- **No empty undo steps:** an empty title, an update or delete for an issue that doesn't exist, or setting a field to the value it already has (e.g. dropping a card back in its own column) changes nothing, so it doesn't add an undo step.
- **Sorting:** `src/sort.ts` is a pure function that returns a new sorted array, so the stored issues are never reordered. Priority puts Urgent first and "No priority" last; ties are broken by issue number, so the order never jumps around. An unknown saved sort value falls back to Priority.
- **Links:** the open issue lives in the URL hash (`src/route.ts`, `src/useIssueRoute.ts`), which needs no server setup on GitHub Pages. Opening or closing the panel adds a history entry, so Back and Forward work; moving between issues with J/K replaces it, so Back doesn't step through every issue. A link to a missing or mistyped issue shows "ORB-99 doesn't exist" instead of an empty panel, and a malformed link is ignored rather than crashing the app. The tab title shows the open issue.
- **Focus:** `src/useDialogFocus.ts` remembers what had focus when a dialog opens, keeps Tab and Shift+Tab inside it (the wrap-around rule is a pure function in `src/focus.ts`), and puts focus back when it closes. Closing the issue panel focuses that issue's row or card, even after moving with J/K; if the issue was deleted, the first issue on screen. When one dialog opens another (a palette command opening the shortcuts help), the closing one hands over its return target instead of stealing focus.
- **Design tokens:** colours and fonts live in `src/index.css` under `@theme`; the light theme overrides the same variables, so components never hard-code colours.
- **Tests:** the reducer is plain TypeScript with no React, so `src/reducer.test.ts` tests it directly with Vitest (create, update, delete, undo, redo, the 50-step limit, reset, labels, plus edge cases: empty titles, unknown ids, no-op changes, and corrupted or hand-edited saved data). `src/route.test.ts` checks reading and building issue links, including mistyped and malformed ones. `src/sort.test.ts` covers each sort order, ties, and that sorting never changes the original list. `src/focus.test.ts` checks the Tab wrap-around rule. `src/people.test.ts` checks initials and that no two teammates share a colour.
- **Deploy:** on every push to `main`, GitHub Actions runs lint and the tests, then builds with Vite and publishes to GitHub Pages. If a check fails, nothing is deployed.

## Tech stack
React 19 · TypeScript · Vite · Tailwind CSS v4 · GitHub Actions → GitHub Pages. No UI library, no state library.

## Project structure
```
src/
  types.ts              Issue, Status, Priority types and labels
  reducer.ts            Pure data logic: reducer, undo/redo history, loading saved data
  reducer.test.ts       Unit tests for the reducer (Vitest)
  route.ts              Reads and builds issue links (#/issue/ORB-4)
  route.test.ts         Unit tests for issue links
  sort.ts               Sort orders (priority, newest, updated, title)
  sort.test.ts          Unit tests for sorting
  people.ts             Avatar initials and colours (pure, unit-tested)
  people.test.ts        Unit tests for avatars
  useIssueRoute.ts      Keeps the open issue in the address bar, with Back/Forward
  focus.ts              Focus-trap rule (pure, unit-tested)
  focus.test.ts         Unit tests for the focus trap
  useDialogFocus.ts     Returns focus on close and keeps Tab inside dialogs
  store.tsx             React provider that holds the data and saves it
  seed.ts               Starter issues for the first visit
  App.tsx               Layout, filtering, global shortcuts, theme
  components/
    Sidebar.tsx         Workspace, views, theme toggle; drawer on mobile
    Header.tsx          View title, list/board switch, search, priority and label filters
    IssueList.tsx       Grouped list, collapsible groups, empty states
    IssueRow.tsx        One issue row with inline priority and status
    Board.tsx           Kanban columns, drag and drop, keyboard moves
    Labels.tsx          Label chips and the label picker
    Avatar.tsx          Initials avatar, or a dashed circle when unassigned
    IssueDetail.tsx     Side panel to edit one issue
    NewIssueModal.tsx   Create form with validation
    CommandPalette.tsx  Ctrl/⌘+K palette with keyboard navigation
    ShortcutsHelp.tsx   Keyboard shortcut reference
    Toast.tsx           Bottom notification with optional Undo
    Icons.tsx           Status and priority icons drawn as SVG
scripts/
  capture.mjs           Records the README demo and screenshots (Playwright)
docs/                   README demo animation and screenshots
```

## Run locally
```bash
npm install
npm run dev      # start locally
npm test         # run the unit tests
npm run lint     # check the code
```

## Build history
1. Issue list, create modal, local persistence
2. Command palette, search, priority filter, shortcuts help
3. Kanban board with drag and drop
4. Undo, toast, issue detail panel, keyboard navigation
5. Mobile layout, light theme, reset demo data
6. Unit tests and a lint + test check before every deploy
7. README demo and screenshots, recorded automatically by a Playwright script
8. Redo (`Ctrl/⌘ + Shift + Z` / `Ctrl + Y`) with its own history stack
9. Edge cases: safe loading of corrupted saved data, no empty undo steps
10. Labels on issues, label chips, and a label filter
11. A link for every issue, with Back/Forward and Copy link
12. Sort options, remembered between visits
13. Accessibility: focus returns after dialogs close, Tab stays inside dialogs, Enter fixes for rows and board cards
14. Assignees with initials avatars

## AI disclosure
Built with help from Claude (Anthropic) as a coding assistant. I reviewed, tested and can explain every file.
