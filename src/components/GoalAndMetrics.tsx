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
  weeklyMinutes: number;
  weeklyGoalHours: number;
  weakestSubject: SubjectStats | null;
  studyStreak: number;
  totalSessions: number;
  todayStr: string;
  onUpdateGoal: (newGoalHours: number) => void;
}

export const GoalAndMetrics: React.FC<GoalAndMetricsProps> = ({
  weeklyMinutes,
  weeklyGoalHours,
  weakestSubject,
  studyStreak,
  totalSessions,
  todayStr,
  onUpdateGoal,
}) => {
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(weeklyGoalHours));
  const [goalError, setGoalError] = useState<string | null>(null);

  const progress = getWeeklyProgress(weeklyMinutes, weeklyGoalHours);
  const windowDates = getWeekWindow(todayStr);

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
            className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance"
          >
            Weekly Study Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Last 7 days ({formatDisplayDate(windowDates.startDate, todayStr)} –{' '}
            {formatDisplayDate(windowDates.endDate, todayStr)})
          </p>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Metric 1: Total Hours Last 7 Days */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-600">Last 7 days</p>
          <p
            data-testid="weekly-hours-value"
            className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums"
          >
            {formatHoursDecimal(progress.weeklyHours)}
            <span className="ml-1.5 font-sans text-lg font-medium text-slate-500">hrs</span>
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {formatMinutesReadable(weeklyMinutes)} logged this week
          </p>
        </div>

        {/* Metric 2: Weekly Goal */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-slate-600">Weekly target</p>
            {!editingGoal && (
              <button
                type="button"
                onClick={handleOpenEdit}
                aria-label="Edit weekly study hours goal"
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
            )}
          </div>

          {!editingGoal ? (
            <>
              <p
                data-testid="weekly-goal-value"
                className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums"
              >
                {formatHoursDecimal(weeklyGoalHours)}
                <span className="ml-1.5 font-sans text-lg font-medium text-slate-500">hrs</span>
              </p>
              <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                {progress.goalMet
                  ? 'Goal achieved this week'
                  : `${formatHoursDecimal(progress.remainingHours)} hrs remaining`}
              </p>
            </>
          ) : (
            <form onSubmit={handleSaveGoal} noValidate className="mt-2 space-y-2">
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
                  className="w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-base font-medium text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  placeholder="10"
                />
                <span className="text-xs text-slate-500">hrs/wk</span>
                <button
                  type="submit"
                  aria-label="Save weekly goal"
                  className="inline-flex items-center justify-center rounded-lg bg-blue-600 p-2 text-white hover:bg-blue-700 cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleCancelGoal}
                  aria-label="Cancel editing weekly goal"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {goalError && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {goalError}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Metric 3: Weakest Subject */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-600">Weakest subject</p>
          {weakestSubject ? (
            <>
              <p
                data-testid="weakest-subject-value"
                className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 truncate"
                title={weakestSubject.subject}
              >
                {weakestSubject.subject}
              </p>
              <p className="mt-2 text-xs text-slate-600 tabular-nums">
                Lowest avg confidence:{' '}
                <span className="font-mono font-semibold text-amber-700">
                  {weakestSubject.avgConfidence.toFixed(1)} / 5
                </span>
              </p>
            </>
          ) : (
            <>
              <p data-testid="weakest-subject-value" className="mt-2 font-display text-2xl font-bold text-slate-400">
                —
              </p>
              <p className="mt-2 text-xs text-slate-500">Log a session to detect weakest subject</p>
            </>
          )}
        </div>

        {/* Metric 4: Study Streak */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-600">Study streak</p>
          <p
            data-testid="study-streak-value"
            className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums"
          >
            {studyStreak}
            <span className="ml-1.5 font-sans text-lg font-medium text-slate-500">
              {studyStreak === 1 ? 'day' : 'days'}
            </span>
          </p>
          <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
            {totalSessions} {totalSessions === 1 ? 'total session' : 'total sessions'} saved
          </p>
        </div>
      </div>

      {/* Weekly Progress Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Progress toward weekly goal
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 tabular-nums">
              {formatHoursDecimal(progress.weeklyHours)} of {formatHoursDecimal(weeklyGoalHours)} hours completed
            </p>
          </div>
          <span
            data-testid="weekly-progress-percent"
            className={`font-mono text-lg font-semibold tabular-nums ${
              progress.goalMet ? 'text-emerald-700' : 'text-blue-600'
            }`}
          >
            {progress.percent}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Weekly study hours progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.clampedPercent}
          className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              progress.goalMet ? 'bg-emerald-600' : 'bg-blue-600'
            }`}
            style={{ width: `${progress.clampedPercent}%` }}
          />
        </div>
      </div>
    </section>
  );
};
