import React, { useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import type { SubjectStats } from '../types/study';
import {
  formatDisplayDate,
  formatHoursDecimal,
  formatMinutesReadable,
  getWeekWindow,
  getWeeklyProgress,
  validateGoalInput,
} from '../utils/studyLogic';

interface GoalAndMetricsProps {
  todayMinutes: number;
  todaySessionCount: number;
  weeklyMinutes: number;
  weeklyGoalHours: number;
  weakestSubject: SubjectStats | null;
  studyStreak: number;
  overallConfidence: number | null;
  totalSessions: number;
  todayStr: string;
  goalSectionRef?: React.RefObject<HTMLDivElement | null>;
  onUpdateGoal: (newGoalHours: number) => void;
  onLogWeakestSubject: (subject?: string) => void;
}

export const GoalAndMetrics: React.FC<GoalAndMetricsProps> = ({
  todayMinutes,
  todaySessionCount,
  weeklyMinutes,
  weeklyGoalHours,
  weakestSubject,
  studyStreak,
  overallConfidence,
  totalSessions,
  todayStr,
  goalSectionRef,
  onUpdateGoal,
  onLogWeakestSubject,
}) => {
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(weeklyGoalHours));
  const [goalError, setGoalError] = useState<string | null>(null);

  const progress = getWeeklyProgress(weeklyMinutes, weeklyGoalHours);
  const windowDates = getWeekWindow(todayStr);

  // Circular SVG geometry
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress.clampedPercent / 100);

  const handleOpenEdit = () => {
    setGoalDraft(String(weeklyGoalHours));
    setGoalError(null);
    setEditingGoal(true);
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateGoalInput(goalDraft);
    if (!result.valid || result.value === undefined) {
      setGoalError(result.error ?? 'Invalid goal.');
      return;
    }
    onUpdateGoal(result.value);
    setGoalError(null);
    setEditingGoal(false);
  };

  const handleCancelGoal = () => {
    setGoalDraft(String(weeklyGoalHours));
    setGoalError(null);
    setEditingGoal(false);
  };

  return (
    <section id="dashboard" aria-labelledby="dashboard-heading" className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            id="dashboard-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl text-balance"
          >
            Weekly Study Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Last 7 days ({formatDisplayDate(windowDates.startDate, todayStr)} –{' '}
            {formatDisplayDate(windowDates.endDate, todayStr)})
          </p>
        </div>
      </div>

      {/* Four Prominent Blocks in a 2×2 card grid */}
      <div
        data-testid="dashboard-summary-quad"
        className="grid grid-cols-2 gap-3 sm:gap-4"
      >
        {/* Block 1: Today's Study */}
        {(() => {
          const dailyTargetHours = weeklyGoalHours > 0 ? weeklyGoalHours / 7 : 0;
          const dailyTargetMinutes = dailyTargetHours * 60;
          const dailyPct =
            dailyTargetMinutes > 0
              ? Math.round((todayMinutes / dailyTargetMinutes) * 100)
              : 0;
          return (
            <div
              data-testid="block-today-study"
              className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5"
            >
              <div>
                <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                  Today's Study
                </p>
                <p
                  data-testid="today-study-value"
                  className="mt-2 font-mono text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums"
                >
                  {formatMinutesReadable(todayMinutes)}
                </p>
              </div>
              <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                {dailyTargetHours > 0
                  ? `${dailyPct}% of ${formatHoursDecimal(dailyTargetHours)}h target`
                  : `${todaySessionCount} ${todaySessionCount === 1 ? 'session' : 'sessions'} today`}
              </p>
            </div>
          );
        })()}

        {/* Block 2: This Week (7 Days) */}
        <div
          data-testid="block-this-week"
          className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5"
        >
          <div>
            <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
              This Week (7 Days)
            </p>
            <p
              data-testid="weekly-hours-value"
              className="mt-2 font-mono text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums"
            >
              {formatHoursDecimal(progress.weeklyHours)}h
            </p>
          </div>
          <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            {progress.goalMet
              ? `Goal met (${formatHoursDecimal(weeklyGoalHours)}h)`
              : `${formatHoursDecimal(progress.remainingHours)}h short of ${formatHoursDecimal(weeklyGoalHours)}h goal`}
          </p>
        </div>

        {/* Block 3: Weakest Subject with CTA */}
        <div
          data-testid="block-weakest-subject"
          className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5"
        >
          <div>
            <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
              Weakest Subject
            </p>
            {weakestSubject ? (
              <>
                <p
                  data-testid="weakest-subject-value"
                  className="mt-2 font-display text-xl sm:text-2xl font-bold tracking-tight truncate"
                  style={{ color: 'var(--accent-text)' }}
                  title={weakestSubject.subject}
                >
                  {weakestSubject.subject}
                </p>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 tabular-nums leading-snug">
                  {weakestSubject.avgConfidence.toFixed(1)} / 5 avg confidence ·{' '}
                  {weakestSubject.sessionCount}{' '}
                  {weakestSubject.sessionCount === 1 ? 'session' : 'sessions'}
                </p>
              </>
            ) : (
              <>
                <p
                  data-testid="weakest-subject-value"
                  className="mt-2 font-display text-xl sm:text-2xl font-bold text-slate-400 dark:text-slate-600"
                >
                  —
                </p>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  No sessions logged yet
                </p>
              </>
            )}
          </div>

          <div className="mt-3">
            <button
              type="button"
              onClick={() => onLogWeakestSubject(weakestSubject?.subject)}
              data-testid="weakest-subject-cta"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-[var(--accent-text)] transition-colors cursor-pointer text-left"
            >
              <span>
                {weakestSubject ? `Revise ${weakestSubject.subject}` : 'Log session'}
              </span>
            </button>
          </div>
        </div>

        {/* Block 4: Study Streak with overall confidence */}
        <div
          data-testid="block-streak"
          className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5"
        >
          <div>
            <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
              Study Streak
            </p>
            <p
              data-testid="study-streak-value"
              className="mt-2 font-mono text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums"
            >
              {studyStreak} {studyStreak === 1 ? 'day' : 'days'}
            </p>
          </div>
          <p
            data-testid="overall-confidence-value"
            className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 tabular-nums leading-snug"
          >
            {overallConfidence !== null
              ? `Overall confidence ${overallConfidence.toFixed(1)} / 5`
              : 'Overall confidence —'}
          </p>
        </div>
      </div>

      {/* Circular Weekly Goal Section */}
      <div
        ref={goalSectionRef}
        data-testid="circular-goal-section"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6"
      >
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            {/* Circular SVG Progress Ring */}
            <div
              role="progressbar"
              aria-label="Weekly study hours progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress.clampedPercent}
              data-testid="weekly-progress-circle"
              className="relative flex h-36 w-36 shrink-0 items-center justify-center"
            >
              <svg className="h-36 w-36 -rotate-90" viewBox="0 0 132 132" aria-hidden="true">
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  strokeWidth="10"
                  className="stroke-slate-100 dark:stroke-slate-800"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-[stroke-dashoffset] duration-500 ease-out"
                  style={{ stroke: progress.goalMet ? '#16A34A' : 'var(--accent)' }}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span
                  data-testid="weekly-progress-percent"
                  className="font-mono text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums"
                >
                  {progress.percent}%
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  of goal
                </span>
              </div>
            </div>

            {/* Goal Details */}
            <div className="text-center sm:text-left">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Weekly study goal
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 tabular-nums">
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {formatHoursDecimal(progress.weeklyHours)}
                </span>{' '}
                of{' '}
                <span
                  data-testid="weekly-goal-value"
                  className="font-mono font-semibold text-slate-900 dark:text-slate-100"
                >
                  {formatHoursDecimal(weeklyGoalHours)}
                </span>{' '}
                hours completed
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {progress.goalMet
                  ? 'Weekly target achieved — keep up the consistency'
                  : `${formatHoursDecimal(progress.remainingHours)} hours remaining in the last 7 days`}
              </p>
            </div>
          </div>

          {/* Goal Target Editor */}
          <div className="w-full sm:w-auto flex flex-col items-center sm:items-end">
            {!editingGoal ? (
              <button
                type="button"
                onClick={handleOpenEdit}
                aria-label="Edit weekly study hours goal"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-[var(--accent-text)] hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors min-h-[40px] whitespace-nowrap cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit Goal ({formatHoursDecimal(weeklyGoalHours)}h)</span>
              </button>
            ) : (
              <form onSubmit={handleSaveGoal} noValidate className="space-y-2">
                <div className="flex items-center gap-2">
                  <label htmlFor="weekly-goal-input" className="sr-only">
                    Weekly study goal in hours
                  </label>
                  <input
                    id="weekly-goal-input"
                    type="text"
                    inputMode="decimal"
                    value={goalDraft}
                    onChange={(e) => {
                      setGoalDraft(e.target.value);
                      if (goalError) setGoalError(null);
                    }}
                    aria-invalid={goalError ? 'true' : 'false'}
                    className="w-24 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 font-mono text-base font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                    placeholder="10"
                  />
                  <span className="text-xs text-slate-500 dark:text-slate-400">hrs/wk</span>
                  <button
                    type="submit"
                    aria-label="Save weekly goal"
                    className="inline-flex items-center justify-center rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] p-2 text-[var(--accent-contrast)] cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelGoal}
                    aria-label="Cancel editing weekly goal"
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {goalError && (
                  <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                    {goalError}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
