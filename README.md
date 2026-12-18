# StudySprint — Smart Study Planner

StudySprint is a browser-based personal study tracker that turns daily study logs into clear weekly progress, subject breakdowns, weakest-subject detection, and live revision reminders—with zero login or backend required.

## Core Features

- **Log Study Sessions (F1)**: Record Date, Subject, optional Topic, Minutes studied, and Confidence (1–5) with strict client-side validation rejecting blank fields, negative/zero minutes, impossible calendar dates (e.g. Feb 30), and future dates.
- **Saved History (F2)**: All sessions persist in browser `localStorage` and display newest-first across page refreshes and restarts.
- **Edit & Delete (F3)**: Edit any saved session in a validated modal or delete with instant dashboard updates and a non-blocking undo option.
- **Search & Filter (F4)**: Filter saved sessions by keyword search (subject or topic), subject dropdown, and inclusive start/end date range or quick `7 Days` preset.
- **Weekly Goal & Dashboard (F5)**: Set an editable weekly study-hours target, track total hours studied in the last 7 days (today and the 6 days prior), inspect study time per subject and daily activity charts, and identify the weakest subject by lowest average confidence.
- **Smart Alerts (F6)**: Live date-aware alerts highlight subjects untouched for 3+ days (e.g. *"You haven’t studied Science for 3 days. Time to revise it!"*), calculate hours remaining toward the weekly target (*"You’re 7 hours short of this week’s target."*), and flag low-confidence subjects.
- **Bonus Study Tools**: Built-in 25-minute Focus Timer / Stopwatch (with 1-click transfer into the session log), Study Streak counter, and Exam Countdown tracker.

## Tech Stack & Libraries

- **React 19** + **TypeScript**
- **Vite 8** (`@vitejs/plugin-react`)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** (`lucide-react`) for UI icons
- **Node.js built-in test runner** (`node:test`) via `tsx` for unit tests (`src/utils/studyLogic.test.ts`)

## Running Locally

```bash
npm install
npm run dev
```

Run unit tests:

```bash
npx --yes tsx --test src/utils/studyLogic.test.ts
```
