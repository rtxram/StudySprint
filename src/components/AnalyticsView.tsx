import React from 'react';
import { Award, Flame, Lock, Timer, Trophy } from 'lucide-react';
import type {
  Achievement,
  ConfidenceBucket,
  DailyStudyTotal,
  StudySession,
  SubjectStats,
  WeeklyConsistencyStats,
} from '../types/study';
import {
  formatHoursDecimal,
  formatMinutesReadable,
} from '../utils/studyLogic';
import { StudyCharts } from './StudyCharts';

interface AnalyticsViewProps {
  sessions: StudySession[];
  subjectStats: SubjectStats[];
  dailyTotals: DailyStudyTotal[];
  weeklyGoalHours: number;
  bestStreak: number;
  longestSession: StudySession | null;
  overallConfidence: number | null;
  confidenceDistribution: ConfidenceBucket[];
  weeklyConsistency: WeeklyConsistencyStats;
  achievements: Achievement[];
  onLogFirstClick: () => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  sessions,
  subjectStats,
  dailyTotals,
  weeklyGoalHours,
  bestStreak,
  longestSession,
  overallConfidence,
  confidenceDistribution,
  weeklyConsistency,
  achievements,
  onLogFirstClick,
}) => {
  const totalMinutesAllTime = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const avgSessionMinutes =
    sessions.length > 0 ? Math.round(totalMinutesAllTime / sessions.length) : 0;
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const confidenceSortedSubjects = [...subjectStats].sort(
    (a, b) => a.avgConfidence - b.avgConfidence,
  );

  return (
    <div className="space-y-8" data-testid="analytics-page">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl text-balance">
          Study Analytics &amp; Achievements
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Trends across subjects, consistency records, and unlocked milestones
        </p>
      </div>

      {/* Key Personal Records Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">All-time study</p>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
            {formatHoursDecimal(totalMinutesAllTime / 60)}{' '}
            <span className="font-sans text-lg font-medium text-slate-500 dark:text-slate-400">hrs</span>
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Across {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Longest session</p>
          <p
            data-testid="record-longest-session"
            className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums"
          >
            {longestSession ? formatMinutesReadable(longestSession.minutes) : '—'}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
            {longestSession ? `${longestSession.subject}${longestSession.topic ? ` · ${longestSession.topic}` : ''}` : 'No sessions yet'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Best streak</p>
          <p
            data-testid="record-best-streak"
            className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums"
          >
            {bestStreak}{' '}
            <span className="font-sans text-lg font-medium text-slate-500 dark:text-slate-400">
              {bestStreak === 1 ? 'day' : 'days'}
            </span>
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Avg session: {avgSessionMinutes > 0 ? `${avgSessionMinutes} min` : '—'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Overall confidence</p>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums">
            {overallConfidence !== null ? overallConfidence.toFixed(1) : '—'}{' '}
            {overallConfidence !== null && (
              <span className="font-sans text-lg font-medium text-slate-500 dark:text-slate-400">/ 5</span>
            )}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {unlockedCount} of {achievements.length} achievements unlocked
          </p>
        </div>
      </div>

      {/* Charts */}
      <StudyCharts
        subjectStats={subjectStats}
        dailyTotals={dailyTotals}
        weeklyGoalHours={weeklyGoalHours}
        onLogFirstClick={onLogFirstClick}
      />

      {/* Confidence & Weekly Consistency Insights */}
      <section
        aria-labelledby="confidence-insights-heading"
        data-testid="confidence-insights-section"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Confidence by Subject Chart */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2
                id="confidence-insights-heading"
                className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
              >
                Confidence by subject
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Average confidence rating (1–5) ordered from lowest to highest
              </p>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {confidenceSortedSubjects.length}{' '}
              {confidenceSortedSubjects.length === 1 ? 'subject' : 'subjects'}
            </span>
          </div>

          {confidenceSortedSubjects.length === 0 ? (
            <div className="mt-5 rounded-lg border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 px-4 py-8 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Log sessions across subjects to compare confidence levels.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3.5" data-testid="confidence-by-subject-chart">
              {confidenceSortedSubjects.map((stat) => {
                const pct = Math.max(8, Math.round((stat.avgConfidence / 5) * 100));
                const needsAttention = stat.avgConfidence <= 2.5;
                return (
                  <div key={stat.subject} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <div className="flex items-baseline gap-2 min-w-0">
                        <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                          {stat.subject}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                          {stat.sessionCount} {stat.sessionCount === 1 ? 'session' : 'sessions'}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                          needsAttention
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {stat.avgConfidence.toFixed(1)} / 5
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${needsAttention ? 'bg-amber-500' : ''}`}
                        style={{
                          width: `${pct}%`,
                          ...(needsAttention ? {} : { backgroundColor: 'var(--accent)' }),
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Confidence Rating Distribution & Weekly Consistency */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 lg:col-span-5">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Confidence &amp; consistency
              </h2>
              <span
                data-testid="weekly-consistency-metric"
                className="font-mono text-xs font-semibold text-[var(--accent-text)] tabular-nums"
              >
                {weeklyConsistency.activeDays} / {weeklyConsistency.totalDays} active days
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Rating breakdown across all sessions
            </p>

            <div className="mt-5 space-y-2.5" data-testid="confidence-distribution-chart">
              {confidenceDistribution.map((bucket) => (
                <div key={bucket.rating} className="flex items-center gap-3 text-xs">
                  <span className="w-10 shrink-0 font-mono font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                    {bucket.rating} / 5
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${bucket.sharePercent}%`,
                        backgroundColor: bucket.rating <= 2 ? '#F59E0B' : 'var(--accent)',
                      }}
                    />
                  </div>
                  <span className="w-16 shrink-0 text-right font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                    {bucket.count} ({bucket.sharePercent}%)
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4 text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              7-day consistency: <strong className="font-mono text-slate-900 dark:text-slate-100">{weeklyConsistency.consistencyPercent}%</strong>
            </span>
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
              Avg on active days:{' '}
              <strong className="font-mono text-slate-900 dark:text-slate-100">
                {weeklyConsistency.averageMinutesPerActiveDay > 0
                  ? formatMinutesReadable(weeklyConsistency.averageMinutesPerActiveDay)
                  : '—'}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* Achievements Section */}
      <section
        aria-labelledby="achievements-heading"
        data-testid="achievements-section"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 id="achievements-heading" className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Achievements
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Milestones earned automatically from your saved study logs
            </p>
          </div>
          <span className="font-mono text-xs font-semibold text-[var(--accent-text)] tabular-nums">
            {unlockedCount} / {achievements.length} unlocked
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((item) => {
            const Icon =
              item.category === 'streak'
                ? Flame
                : item.category === 'focus'
                  ? Timer
                  : item.category === 'mastery'
                    ? Trophy
                    : Award;

            return (
              <div
                key={item.id}
                data-testid={`achievement-${item.id}`}
                data-unlocked={item.unlocked ? 'true' : 'false'}
                className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                  item.unlocked
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          item.unlocked
                            ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                            : 'bg-slate-200/80 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {item.unlocked ? <Icon className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {item.title}
                        </h3>
                        <p className="text-[11px] font-medium tabular-nums text-slate-600 dark:text-slate-400">
                          {item.unlocked ? 'Unlocked' : 'In progress'} · {item.progressText}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${item.progressPercent}%`,
                      backgroundColor: item.unlocked ? 'var(--accent)' : '#94A3B8',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
