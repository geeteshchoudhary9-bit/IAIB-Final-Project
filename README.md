# StudySprint

A client-side study planner, focus timer, and analytics web application built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS v4**. All data is stored locally in the browser using `localStorage` with zero backend servers, authentication walls, or external databases required.

> **Note:** All preloaded data in this project (profile, subjects, study records, tasks, goals, schedule blocks, events, notifications, badges, and feature requests) is **100% fictional sample data** created solely for demonstration and testing purposes. No real student or personal data is included.

---

## Problem Statement

Students juggling multiple courses often lose track of three things at once:
1. Whether they are actually on pace for their **weekly study target**.
2. Which subject has been **neglected** for several days.
3. Which subject has the **lowest self-rated confidence** and needs focused revision next.

StudySprint solves this in one fast, offline-ready workspace by turning logged study sessions into live rolling 7-day progress, weakest-subject rankings, dynamic inactivity reminders, and streak/badge feedback.

---

## Core Features (F1–F6)

| ID | Feature | Implementation |
| --- | --- | --- |
| **F1** | **Add Study Session** | Log a session from the Dashboard or Analytics modal (`LogSessionModal`) with strict validation for topic, subject, real non-future calendar date (`YYYY-MM-DD`), positive whole-number duration (`1–720` min), focus score (`1–100`), and confidence rating (`1–5`). |
| **F2** | **History & Persistence** | View all records sorted newest-first across Dashboard and Analytics (desktop table + responsive mobile cards). State persists under `localStorage` key `studysprint_unified_state_v1` with defensive validation that ignores malformed entries instead of crashing. |
| **F3** | **Edit & Delete Sessions** | Edit any study session or delete it with confirmation (`ConfirmDeleteModal`). Deleting a subject asks for confirmation and safely preserves historical study records. Every mutation immediately recalculates charts, weekly goals, weakest subjects, streaks, badges, and smart alerts. |
| **F4** | **Search & Filter** | Pure filter engine (`src/utils/filters.ts`) filters records by subject, study mode (`pomodoro`, `deep-work`, `stopwatch`), date range (`from`/`to`), and free-text search across topic, notes, mode, date, subject code, and subject name. |
| **F5** | **Goals & Analytics** | Manage one persistent primary weekly study goal (`GoalModal`). Dashboard and Analytics compute rolling 7-day totals, completion percentage (1-decimal precision clamped to `0–100%`), subject-wise breakdown, and weakest-subject ranking from valid `1–5` confidence ratings. |
| **F6** | **Smart Alerts** | Pure alert engine (`src/utils/smartAlerts.ts`) dynamically computes: **Alert A** (3-day per-subject inactivity reminder or unstudied-subject prompt), **Alert B** (weekly goal hours remaining or goal-reached summary), overall daily activity check-in, rolling 7-day subject balance skew, and due/overdue task reminders. |

### Additional Built-in Workflows
- **Real-time Focus Timer (`/focus`)**: Timestamp-backed Pomodoro and stopwatch tracking (`Date.now()` elapsed deltas) with no artificial 5-minute floor or hardcoded focus score. Sessions must reach at least 60 seconds and prompt for user-entered focus rating (`1–100`) and confidence (`1–5`) before saving.
- **Dynamic Study Streak & Badges (`/achievements`)**: Consecutive daily study streak (`computeStudyStreak`) is derived strictly from valid non-future study record dates (with DST-safe date shifting). Badges (`b-1` through `b-4`) recompute live via `evaluateBadges` with duplicate-ID deduplication.
- **Planner, Calendar, Alerts, Profile & Settings**: Task checklist, study block scheduling, calendar overview, notification inbox, inline-validated student profile editor, and light/dark theme + preferences.

---

## Calculation Logic

### 1. Rolling 7-Calendar-Day Window
Weekly totals include **today** and the **previous 6 calendar days** (`0 <= daysAgo <= 6`). Older records, future-dated records, and invalid dates are excluded (`getRollingWeekRecords`, `getRollingWeekMinutes`).

### 2. Weekly Goal Progress
```text
percent = clamp((rolling7DayMinutes / targetMinutes) * 100, 0, 100)  // rounded to 1 decimal
```
Example: `45 min / 600 min = 7.5%`. Decimal hours are formatted cleanly without trailing zeros (`formatHoursClean`).

### 3. Weakest Subject Calculation
- Computed exclusively from valid, non-future sessions carrying an integer `confidence` rating between `1` and `5`.
- Subjects without any rated sessions are **excluded** rather than treated as weakest.
- Ties for the lowest average confidence are returned transparently (`computeWeakestSubjects`).

### 4. Dynamic Smart Alerts
- **Alert A (Per-subject inactivity):** `"You haven't studied <Subject> for N days. Time to revise it!"` when a subject's latest valid non-future session is `>= 3` days old. Unstudied subjects display a `"Not started"` prompt.
- **Alert B (Weekly goal pace):** `"You're X hours short of this week's target."` when rolling 7-day minutes are below target; switches to a `"Goal reached"` summary when met or exceeded.

### 5. Study Streak & Badge Eligibility
- **Streak:** Counts consecutive calendar days ending today (or yesterday if nothing is logged yet today). A gap breaks the streak back to `0`.
- **Badges:**
  - `b-1` (*First Sprint*): ≥ 1 valid study session
  - `b-2` (*5-Day Rhythm*): real streak ≥ 5 consecutive days
  - `b-3` (*Weekly Goal Closer*): rolling 7-day minutes ≥ active weekly goal target
  - `b-4` (*Task Finisher*): all sprint tasks completed (when at least 1 task exists)

---

## Starter Sample Data (Fictional)

All initial workspace records included in `src/data/seedData.ts` are **sample/fictional data only**—you can edit, delete, or reset them at any time:
- **Profile:** Maya Lin (fictional student profile)
- **Subjects:** `CS 301` (*Algorithms & Complexity*) and `BIO 210` (*Cell Biology*)
- **Study Records:** 3 consecutive days (`0`, `-1`, `-2` days from today) totaling `155` minutes, rated with fictional confidence values (`CS 301`: `4` and `3` → avg `3.5/5`; `BIO 210`: `2` → avg `2/5`, genuinely identified as weakest on first load)
- **Streak & Badges:** Starts at a live `3`-day streak with `b-2` (*5-Day Rhythm*) accurately locked (`3/5`).

Existing valid `localStorage` data is **never** overwritten on load.

---

## Tech Stack

Actual project dependencies from `package.json`:
- **UI & Routing:** React `^19.0.1`, React DOM `^19.0.1`, React Router DOM `^7.1.5`
- **Build & Tooling:** Vite `^8.3.0`, TypeScript `^5.8.3` (`"strict": true`)
- **Styling:** Tailwind CSS `^4.3.3` (`@tailwindcss/vite`)
- **Animation & Icons:** Framer Motion `^12.0.0`, Lucide React `^0.546.0`
- **Testing:** Vitest `^5.1.2`, `jsdom` `^31.3.0`

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Install & Run
```bash
npm install
npm run dev
```
The dev server runs on `http://localhost:3000`.

### Scripts
| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite dev server on port 3000 |
| `npm test` | Run automated Vitest test suite once (`vitest run`) |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run lint` | Type-check the entire project under TypeScript strict mode (`tsc --noEmit`) |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Data Storage & Privacy

StudySprint is 100% browser-local:
- All state is saved in `window.localStorage` under `studysprint_unified_state_v1`.
- Clearing browser site data resets the workspace to starter demo records.
- No server API, cloud sync, analytics tracker, or user credentials are used.

---

## Project Structure

```text
src/
├── components/
│   ├── AppShell.tsx
│   └── shared/          # LogSessionModal, GoalModal, ConfirmDeleteModal, ToastStack, etc.
├── context/
│   └── StudySprintContext.tsx
├── data/
│   └── seedData.ts
├── pages/               # Dashboard, Analytics, Focus, Planner, Calendar, Alerts, Achievements, Profile, Settings, Help
├── types/
│   └── studysprint.ts
├── utils/
│   ├── badges.ts
│   ├── filters.ts
│   ├── formatters.ts
│   └── smartAlerts.ts
└── __tests__/           # Automated Vitest unit & journey tests
```

---

## Screenshots

- *Add captured desktop and mobile screenshots here before final submission.*

---

## Known Limitations

- **Single primary weekly goal:** The goal workflow tracks one active weekly target (`state.goals[0]`). Multiple simultaneous custom goals are not currently implemented.
- **Browser-local storage only:** Data does not sync across devices or browsers. Clearing `localStorage` removes saved history.
- **Automated UI/screenshot verification:** Unit, validation, calculation, alert, persistence, and user-journey logic are verified with Vitest (`npm test`), and strict TypeScript typing is verified with `tsc --noEmit`. Visual layout checks across real device viewports (`320×568` through `1920×1080`) should be performed manually before submission.
- **Single-user app:** No authentication, multi-user accounts, or external calendar sync.

---

## References & AI Assistance

This project used AI tools as development and planning aids:

- **ChatGPT** — Used for brainstorming, planning, requirement checks, and documentation/evaluation feedback.
- **AI Coding Assistant** — Used to help inspect the codebase, implement bug fixes and features, set up TypeScript strict mode, write automated Vitest tests, and update `README.md`.

All code, calculations, and test results are verified locally via `npm test`, `npm run lint`, and `npm run build`.
