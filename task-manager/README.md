# TaskFlow — Dynamic Task Manager & Productivity Tracker

A modern, minimalist **Task Manager & Productivity Tracker** built with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)** featuring live statistics, multi-criteria filtering, drag-and-drop task reordering, dark mode, and resilient `localStorage` persistence.

---

## Project Overview

**TaskFlow** is designed to feel like a clean, fast productivity SaaS workspace with zero build steps, zero external JS frameworks, and full offline compatibility. Open `index.html` directly over `file://` or serve it through any local static server — all modules load via classic `<script>` tags in strict dependency order to avoid CORS errors.

---

## Features

- **Personalized Dashboard Header**: Time-aware greeting (defaults to `Panchaksharayya`, customizable in **Settings**), formatted local date, dynamic task summary sentence, live title search bar (`/` shortcut), and primary **Add Task** action (`N` shortcut).
- **Live Statistics & Insights**: Real-time **Total**, **Active**, **Completed**, and **Overdue** counters (each clickable as a filter shortcut), completion percentage with an animated gradient progress bar, plus interactive **Category** and **Priority** mini breakdowns.
- **Full Task CRUD**:
  - **Create / Edit Modal**: Title (required, trimmed, max 120 chars with counter), optional description (max 2,000 chars), Category (`Work`, `Personal`, `Study`), Priority (`Low`, `Medium`, `High`), required Due Date, optional Due Time, and inline validation errors (no `alert()` popups).
  - **Read-Only Detail Modal**: View full task description, status/category/priority badges, formatted due date/time with relative indicator, created/updated timestamps, and quick **Complete/Reopen**, **Edit**, and **Delete** buttons.
  - **Custom Confirmation Modal**: Accessible custom confirmation dialog (no `window.confirm()`) for deleting a task, clearing completed tasks, or resetting all tasks.
- **Seamless Combined Filtering & Sorting**:
  - Status (`All`, `Active`, `Overdue`, `Completed`)
  - Category (`All`, `Work`, `Personal`, `Study`)
  - Priority (`All`, `High`, `Medium`, `Low`)
  - Sort (`Manual Order`, `Due Date`, `Priority`, `Created Date`)
  - Live case-insensitive title search with clear button
  - Active filter badge counter and one-click **Reset Filters**
- **Drag-and-Drop & Accessible Reordering**: HTML5 drag-and-drop with crisp drop-line indicators persisted in `localStorage`, plus move up/down buttons and `Alt + ↑/↓` keyboard reordering.
- **Polished UX**: Animated checkmark draw + strikethrough transitions, **Undo** toast notifications on delete and clear completed, differentiated inline SVG empty states, dedicated **Categories** overview, and **Settings** (greeting name, Light/Dark theme picker, Load Sample Tasks, Export JSON, Clear Completed, Reset All).
- **Dark Mode**: Warm off-white Light theme (`#FAF9F6`) with Indigo–Violet accents (`#4F46E5` → `#7C3AED`) and a refined deep charcoal Dark theme persisted in `localStorage` with flash-free initial boot.
- **Responsive Design**: Adaptive CSS Grid & Flexbox layout across desktop, tablet, and mobile with a slide-over sidebar drawer.

---

## Technology Stack

- **HTML5**: Semantic landmarks, accessible modals (`role="dialog"`, `role="alertdialog"`), live regions (`aria-live="polite"`).
- **CSS3**: Custom properties (design tokens), Flexbox, CSS Grid, glassmorphic surfaces (`backdrop-filter`), responsive media queries, `prefers-reduced-motion` support.
- **Vanilla JavaScript (ES6+)**: Modular global namespaces (`window.TaskStorage`, `window.TaskStore`, `window.TaskFilters`) plus reusable top-level `saveToLocalStorage` and `loadFromLocalStorage` helpers.
- **Typography**: `Plus Jakarta Sans` & `Inter` via Google Fonts with crisp system fallbacks.

---

## Installation & Running

No build tools or package installation are required.

### Option 1 — Open directly in a browser
Double-click `index.html` inside the `task-manager/` folder (works cleanly over `file://`).

### Option 2 — Serve locally over HTTP (optional)
```bash
# Using Python
python -m http.server 5500 --directory task-manager

# Or using Node (serve)
npx serve task-manager
```
Then visit `http://localhost:5500`.

---

## How `localStorage` Works

All persistence logic lives in [`js/storage.js`](js/storage.js), which exposes reusable helpers both globally (`window.saveToLocalStorage`, `window.loadFromLocalStorage`) and under `window.TaskStorage`.

| Storage Key | Purpose |
| --- | --- |
| `taskflow_tasks_v1` | JSON array of task records including `order` for manual drag-and-drop sequence |
| `taskflow_settings_v1` | User preferences (`displayName` for the personalized greeting) |
| `taskflow_theme_v1` | Active theme (`"light"` or `"dark"`) |
| `taskflow_tasks_v1_corrupted_backup` | Created only if corrupted JSON is detected, preserving the raw payload before safe reset |

**Safety & Resilience Guarantees:**
- **First-Visit Seeding Only**: Starter tasks (5 balanced examples spanning Work/Personal/Study, High/Medium/Low, and Active/Completed/Overdue relative to today) are seeded only when `taskflow_tasks_v1` is `null` (first-ever visit). Deleting all tasks persists `[]`, so refreshing keeps the empty workspace intact.
- **Corruption Recovery**: Invalid JSON or malformed task records are sanitized or safely reset with a helpful warning toast — unrelated keys (theme, settings, or other apps on the same origin) are never wiped.
- **Auto-Save**: Every task creation, edit, status toggle, deletion, undo, reorder, theme toggle, and settings update saves immediately.

---

## Project Structure

```text
task-manager/
├── index.html          # Semantic app shell, views, modals, and classic script includes
├── css/
│   ├── style.css       # Design tokens, light/dark themes, components, animations
│   └── responsive.css  # Desktop, tablet drawer, and mobile breakpoints
├── js/
│   ├── storage.js      # Reusable localStorage helpers, sanitization, first-visit seeding
│   ├── tasks.js        # Task CRUD, validation, due/overdue logic, ordering, live stats
│   ├── filters.js      # Combined search, status, category, priority, and sort pipeline
│   └── app.js          # DOM controller, modals, drag-and-drop, toasts, keyboard shortcuts
├── assets/
│   ├── logo.svg        # TaskFlow brand mark
│   └── favicon.svg     # Browser favicon
├── README.md           # Project documentation
└── .gitignore          # Common OS, editor, and tooling ignores
```

---

## Testing Checklist

- [ ] **First visit**: 5 starter tasks appear across Work, Personal, and Study with accurate stats (4 active, 1 completed, 1 overdue, 20%).
- [ ] **Create task**: Blank title/missing due date shows inline errors; valid task saves at the top and persists after refresh.
- [ ] **View / Edit / Delete**: Detail modal shows full content; Edit updates task cleanly; Delete opens custom confirmation modal and offers an Undo toast.
- [ ] **Complete / Reopen**: Animated checkmark toggles status, updates strikethrough, stats, progress bar, and persists across refresh.
- [ ] **Combined filtering & search**: Search + Status + Category + Priority + Sort work together; active filter count updates; Reset Filters restores defaults.
- [ ] **Drag-and-drop reordering**: Dragging tasks in Manual Order shows drop indicator and retains order after page refresh; `Alt + ↑/↓` works on focused cards.
- [ ] **Clear Completed & Reset All**: Both require custom confirmation modal; deleting all tasks keeps the empty state after refresh (does not re-seed).
- [ ] **Corrupted storage recovery**: Setting `localStorage.setItem('taskflow_tasks_v1', '{bad json')` and reloading shows a warning toast without wiping theme/settings.
- [ ] **Theme toggle & Settings**: Switching Dark/Light mode and changing the Display Name persist after reload.
- [ ] **Export JSON**: Downloads a valid `taskflow-backup-YYYY-MM-DD.json` file.
- [ ] **Responsive layout**: Verify desktop (`1440px`), tablet drawer (`768px`), and mobile (`390px`) views with no horizontal overflow.

---

## Screenshots

| View | Preview |
| --- | --- |
| Dashboard (Desktop — Light) | ![TaskFlow Desktop Light](assets/dashboard-desktop.png) |
| Dashboard (Desktop — Dark) | ![TaskFlow Desktop Dark](assets/dashboard-dark.png) |
| Dashboard (Mobile) | ![TaskFlow Mobile](assets/dashboard-mobile.png) |

---

## Developer

- **Name**: Panchaksharayya
- **GitHub**: [https://github.com/panchaksharayya12](https://github.com/panchaksharayya12)

### Repository Setup

```bash
git init
git add .
git commit -m "feat: build TaskFlow dynamic task manager and productivity tracker"
git branch -M main
git remote add origin https://github.com/panchaksharayya12/<repo>.git
git push -u origin main
```
