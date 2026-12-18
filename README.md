# StudySprint — Smart Study Planner

A browser-based personal study planner that turns daily study logs into clear weekly progress, subject balance analytics, weakest-subject detection, and actionable revision reminders.

**Live Application:** [https://studysprint.rtxram.workers.dev/](https://studysprint.rtxram.workers.dev/)

---

## Overview

Students often struggle to see where their study time actually goes, which subjects are falling behind, and which topics need another round of revision. **StudySprint** solves this by combining structured session logging, a rolling 7-day goal tracker, confidence-weighted analytics, a focus timer, and personalized revision guidance in a single responsive web application.

StudySprint requires no account, sign-up, or backend server. All sessions, weekly goals, exam countdowns, and appearance preferences are saved locally in the browser and persist across refreshes and restarts.

---

## Key Features

### 1. Dashboard & Weekly Goal
- **Four-Card Overview Grid**: Displays **Today's Study** (with percentage of daily pace target), **This Week (7 Days)** total hours and remaining gap, **Weakest Subject** (lowest average confidence rating with a quick revision link), and **Study Streak** (consecutive study days alongside overall confidence).
- **Circular Weekly Goal Tracker**: Visualizes progress toward an editable weekly study-hours goal over a rolling 7-day window (today and the 6 preceding calendar days).

### 2. Study Session Logging & Saved History
- **Validated Entry Form**: Log Date (with `Today`/`Yesterday` shortcuts and calendar picker), Minutes studied (with `25m`, `45m`, `60m` presets), Subject (with quick-select chips), optional Topic, and Confidence rating (`1` to `5`).
- **Input Validation**: Rejects blank required fields, non-positive or non-integer minutes, impossible calendar dates (such as February 30), and future dates.
- **Persistent History**: Displays all saved sessions newest-first with inline **Edit** (modal) and **Delete** controls, plus a one-click **Undo** banner after deletion.
- **Search & Multi-Criteria Filtering**: Filter records by keyword (subject or topic), subject dropdown, inclusive start/end date range, or a quick `7 Days` window.
- **Sample Data & Reset Controls**: Includes starter sample logs for instant exploration alongside a `Clear All` option.

### 3. Smart Alerts
- **Inactivity Reminders**: Automatically detects subjects that have not been studied for 3 or more days and clears the alert as soon as a recent session is logged.
- **Weekly Target Pacing**: Calculates remaining hours needed to hit the current 7-day weekly goal along with a suggested daily pace.
- **Confidence Alerts**: Highlights the subject with the lowest recorded confidence rating to prompt targeted revision.

### 4. Analytics & Achievements
- **Personal Records**: Tracks all-time study hours, longest single session, best historical streak, and overall confidence.
- **Visual Charts**:
  - **Study Time per Subject**: Horizontal comparison bars with a `Last 7 days` / `All time` toggle and per-subject average confidence.
  - **Daily Study Activity**: 7-day column chart with a dashed daily target pace indicator.
  - **Confidence by Subject**: Sorted confidence meters (`1.0` to `5.0`) highlighting subjects needing attention.
  - **Confidence & Consistency**: Breakdown of session counts across ratings `1` through `5`, 7-day active-day percentage, and average minutes per active day.
- **Achievements**: Nine milestone cards (`First Step`, `3-Day Streak`, `7-Day Streak`, `Deep Focus (60m)`, `Marathon Session (90m)`, `Weekly Goal Achieved`, `Well-Rounded`, `10-Hour Milestone`, and `Confidence Builder`) tracking unlocked and in-progress progress.

### 5. Focus Timer
- **Adjustable Study Duration**: Customize sessions between `5` and `180` minutes using presets (`15`, `25`, `45`, `60`, `90` min), `-5`/`+5` steppers, or direct input.
- **Break Modes**: Dedicated `Short break (15 min)` and `Long break (40 min)` modes.
- **Pre-Session Subject & Topic Bar**: Set the Subject and optional Topic before starting the timer.
- **Pause/Completion Handoff**: Once a focus timer is paused or completed, a **Log session (x min)** button carries the elapsed minutes, Subject, and Topic directly into the study log form.

### 6. Study Coach & Exam Countdown
- **Personalized Recommendations & Reminders**: Computes next steps and prioritized reminders locally from study recency, weakest-subject confidence, weekly target pacing, and upcoming exam dates, each paired with direct action buttons.
- **Exam Countdown**: Track upcoming exam dates alongside weekly logs so deadlines stay visible.

### 7. Appearance & Accessibility
- **Dark Mode**: Animated sun-to-moon theme switcher persisted across sessions.
- **Custom Theme Color Wheel**: Interactive color wheel and swatch selector allowing custom accent colors while automatically maintaining readable button and text contrast.
- **Responsive Layout**: Designed for both desktop and mobile viewports with a bottom navigation bar (`Dashboard`, `Analytics`, `Focus`, `Coach`).

---

## Technology Stack & Tools

| Category | Tool / Library | Purpose |
| --- | --- | --- |
| UI Framework | React 19 (`react`, `react-dom`) | Component-based SPA architecture |
| Language | TypeScript | Static typing across UI and domain logic |
| Build Tool | Vite 8 (`@vitejs/plugin-react`) | Fast development server and production bundling |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) | Utility-first styling, responsive grids, dark mode |
| Icons | Lucide React (`lucide-react`) | Crisp vector UI icons |
| Typography | Google Fonts (`Plus Jakarta Sans`, `DM Sans`, `JetBrains Mono`) | Headings, body copy, and tabular numerals |
| Persistence | Browser `localStorage` | Zero-backend client-side storage (`studysprint_data_v1`, `studysprint_theme_v1`) |
| Testing | Node.js Test Runner (`node:test`) & `tsx` | Deterministic unit tests for date, alert, streak, and analytics logic |
| Hosting | Cloudflare Pages | Static site deployment (`https://studysprint.rtxram.workers.dev/`) |
| Development Tools | Google AI Studio Build, Git, GitHub | App prototyping, iteration, and source control |

---

## Project Structure

```text
.
├── index.html                   # Entry HTML, Google Fonts, and metadata
├── package.json                 # Scripts and dependencies
├── src/
│   ├── App.tsx                  # Top-level state, tab routing, and Focus timer lifecycle
│   ├── main.tsx                 # Theme pre-hydration and React mount
│   ├── index.css                # Tailwind CSS v4 entry and CSS theme variables
│   ├── types/
│   │   └── study.ts             # Shared TypeScript interfaces
│   ├── utils/
│   │   ├── storage.ts           # localStorage read/write and sample seed data
│   │   ├── studyLogic.ts        # Validation, 7-day math, alerts, coach, and analytics logic
│   │   ├── studyLogic.test.ts   # Unit test suite
│   │   └── theme.ts             # Color math, WCAG contrast tokens, and theme persistence
│   └── components/
│       ├── TopBar.tsx           # Brand header, theme controls, and quick log trigger
│       ├── BottomNav.tsx        # Bottom navigation across Dashboard, Analytics, Focus, Coach
│       ├── GoalAndMetrics.tsx   # 2x2 summary grid and circular weekly goal progress ring
│       ├── SmartAlertsPanel.tsx # Live date-based and target-based alerts
│       ├── StudyCharts.tsx      # Subject time and 7-day daily activity charts
│       ├── SessionForm.tsx      # Validated create/edit study session form
│       ├── SessionHistory.tsx   # Searchable, filterable session list with edit/delete/undo
│       ├── StudyTools.tsx       # Exam countdown manager
│       ├── AnalyticsView.tsx    # Personal records, confidence charts, and achievements grid
│       ├── FocusView.tsx        # Adjustable focus timer, break modes, and session handoff
│       ├── CoachView.tsx        # Actionable recommendations and study reminders
│       └── ThemeControls.tsx    # Dark mode toggle and color wheel theme picker
└── vite.config.ts               # Vite configuration
```

---

## Local Development

### Prerequisites
- Node.js 20+ and npm

### Setup & Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run TypeScript type check
npm run lint

# Run unit tests
npx --yes tsx --test src/utils/studyLogic.test.ts

# Create production build in dist/
npm run build
```

---

## Deployment

StudySprint compiles to a static bundle in `dist/` and is deployed on **Cloudflare Pages**:

- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Live URL**: [https://studysprint.rtxram.workers.dev/](https://studysprint.rtxram.workers.dev/)

---

## Data & Privacy

- All application records are stored exclusively in your browser's `localStorage`.
- No user accounts, telemetry, or external database calls are used.
- Clearing site data in browser settings will remove locally stored study logs and preferences.
