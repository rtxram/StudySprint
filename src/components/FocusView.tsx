import React from 'react';
import { Coffee, Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { PRESET_SUBJECTS } from '../utils/studyLogic';

export type FocusTimerMode = 'focus' | 'short-break' | 'long-break';

export const SHORT_BREAK_MINUTES = 15;
export const LONG_BREAK_MINUTES = 40;

interface FocusViewProps {
  mode: FocusTimerMode;
  focusMinutes: number;
  running: boolean;
  elapsedSeconds: number;
  focusSubject: string;
  focusTopic: string;
  availableSubjects: string[];
  onChangeFocusSubject: (subject: string) => void;
  onChangeFocusTopic: (topic: string) => void;
  onSelectMode: (mode: FocusTimerMode) => void;
  onChangeFocusMinutes: (minutes: number) => void;
  onToggleRunning: () => void;
  onReset: () => void;
  onApplyTimerSession: (payload: { minutes: number; subject?: string; topic?: string }) => void;
}

export const FocusView: React.FC<FocusViewProps> = ({
  mode,
  focusMinutes,
  running,
  elapsedSeconds,
  focusSubject,
  focusTopic,
  availableSubjects,
  onChangeFocusSubject,
  onChangeFocusTopic,
  onSelectMode,
  onChangeFocusMinutes,
  onToggleRunning,
  onReset,
  onApplyTimerSession,
}) => {
  const activeTargetMinutes =
    mode === 'short-break'
      ? SHORT_BREAK_MINUTES
      : mode === 'long-break'
        ? LONG_BREAK_MINUTES
        : focusMinutes;

  const totalSeconds = activeTargetMinutes * 60;
  const remainingSeconds = Math.max(0, totalSeconds - elapsedSeconds);
  const mins = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const secs = String(remainingSeconds % 60).padStart(2, '0');

  const progressRatio = totalSeconds > 0 ? Math.min(1, elapsedSeconds / totalSeconds) : 0;
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const loggableMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
  const isPausedOrCompleted = mode === 'focus' && !running && elapsedSeconds > 0;
  const isCompleted = elapsedSeconds >= totalSeconds && totalSeconds > 0;

  const subjectSuggestions = Array.from(
    new Set([...availableSubjects, ...PRESET_SUBJECTS]),
  ).slice(0, 8);

  const modeTitle =
    mode === 'short-break'
      ? 'Short break'
      : mode === 'long-break'
        ? 'Long break'
        : isCompleted
          ? 'Focus completed'
          : 'Focus session';

  return (
    <div className="space-y-6" data-testid="focus-page">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl text-balance">
          Focus Timer
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Set an adjustable study block or take a 15-minute or 40-minute break
        </p>
      </div>

      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
        {/* Top Mode & Break Controls */}
        <div className="flex flex-col items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 sm:flex-row">
          <button
            type="button"
            onClick={() => onSelectMode('focus')}
            aria-pressed={mode === 'focus'}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors min-h-[40px] cursor-pointer ${
              mode === 'focus'
                ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            Focus ({focusMinutes} min)
          </button>

          {/* Two Secondary Break Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Break durations">
            <button
              type="button"
              onClick={() => onSelectMode('short-break')}
              aria-pressed={mode === 'short-break'}
              data-testid="short-break-btn"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors min-h-[40px] whitespace-nowrap cursor-pointer ${
                mode === 'short-break'
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Short break (15 min)</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectMode('long-break')}
              aria-pressed={mode === 'long-break'}
              data-testid="long-break-btn"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors min-h-[40px] whitespace-nowrap cursor-pointer ${
                mode === 'long-break'
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Long break (40 min)</span>
            </button>
          </div>
        </div>

        {/* Subject & Topic Input Bar (Focus mode) */}
        {mode === 'focus' && (
          <div className="mt-5 space-y-2.5" data-testid="focus-subject-topic-bar">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="focus-subject-input"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400"
                >
                  Subject
                </label>
                <input
                  id="focus-subject-input"
                  type="text"
                  list="focus-subject-suggestions"
                  placeholder="e.g. Maths, Science"
                  value={focusSubject}
                  onChange={(e) => onChangeFocusSubject(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]"
                />
                <datalist id="focus-subject-suggestions">
                  {subjectSuggestions.map((subj) => (
                    <option key={subj} value={subj} />
                  ))}
                </datalist>
              </div>

              <div>
                <label
                  htmlFor="focus-topic-input"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400"
                >
                  Topic (optional)
                </label>
                <input
                  id="focus-topic-input"
                  type="text"
                  placeholder="e.g. Algebra, Organic Chemistry"
                  value={focusTopic}
                  onChange={(e) => onChangeFocusTopic(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]"
                />
              </div>
            </div>

            {subjectSuggestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick focus subject options">
                {subjectSuggestions.slice(0, 6).map((subj) => {
                  const active = focusSubject.trim().toLowerCase() === subj.toLowerCase();
                  return (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => onChangeFocusSubject(subj)}
                      aria-pressed={active}
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {subj}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Circular Timer Display */}
        <div className="my-7 flex flex-col items-center">
          <div className="relative flex h-56 w-56 items-center justify-center">
            <svg className="h-56 w-56 -rotate-90" viewBox="0 0 216 216" aria-hidden="true">
              <circle
                cx="108"
                cy="108"
                r={radius}
                fill="none"
                strokeWidth="10"
                className="stroke-slate-100 dark:stroke-slate-800"
              />
              <circle
                cx="108"
                cy="108"
                r={radius}
                fill="none"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-300 ease-out"
                style={{ stroke: 'var(--accent)' }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate max-w-full">
                {mode === 'focus' && focusSubject.trim()
                  ? focusSubject.trim()
                  : modeTitle}
              </span>
              <span
                data-testid="focus-timer-display"
                className="mt-1 font-mono text-5xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums"
              >
                {mins}:{secs}
              </span>
              <span className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {elapsedSeconds > 0
                  ? `${Math.floor(elapsedSeconds / 60)}m ${elapsedSeconds % 60}s elapsed`
                  : `${activeTargetMinutes} minutes set`}
              </span>
            </div>
          </div>

          {/* Primary Play/Pause, Reset & Log Session (only when paused or completed) */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {!isCompleted && (
              <button
                type="button"
                onClick={onToggleRunning}
                data-testid="focus-start-pause-btn"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-7 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] transition-colors cursor-pointer"
              >
                {running ? (
                  <>
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>{elapsedSeconds > 0 ? 'Resume' : 'Start'}</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onReset}
              aria-label="Reset focus timer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </button>

            {isPausedOrCompleted && (
              <button
                type="button"
                onClick={() =>
                  onApplyTimerSession({
                    minutes: loggableMinutes,
                    subject: focusSubject.trim() || undefined,
                    topic: focusTopic.trim() || undefined,
                  })
                }
                data-testid="focus-log-btn"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-2.5 text-sm font-medium text-[var(--accent-text)] hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Log session ({loggableMinutes} min)</span>
              </button>
            )}
          </div>
        </div>

        {/* Adjustable Focus Duration Controls */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Adjust focus duration
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose a preset or customize between 5 and 180 minutes
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeFocusMinutes(Math.max(5, focusMinutes - 5))}
                aria-label="Decrease focus duration by 5 minutes"
                data-testid="focus-decrease-btn"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>

              <label htmlFor="focus-minutes-input" className="sr-only">
                Custom focus minutes
              </label>
              <input
                id="focus-minutes-input"
                type="number"
                min={5}
                max={180}
                step={5}
                value={focusMinutes}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  if (Number.isFinite(next) && next >= 1 && next <= 180) {
                    onChangeFocusMinutes(Math.round(next));
                  }
                }}
                className="h-10 w-20 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 text-center font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums focus:border-[var(--accent)] focus:outline-none"
              />

              <button
                type="button"
                onClick={() => onChangeFocusMinutes(Math.min(180, focusMinutes + 5))}
                aria-label="Increase focus duration by 5 minutes"
                data-testid="focus-increase-btn"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Focus duration presets">
            {[15, 25, 45, 60, 90].map((preset) => {
              const active = mode === 'focus' && focusMinutes === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChangeFocusMinutes(preset)}
                  aria-pressed={active}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {preset} min
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
