import React, { useState } from 'react';
import type { DailyStudyTotal, SubjectStats } from '../types/study';
import { formatMinutesReadable } from '../utils/studyLogic';

interface StudyChartsProps {
  subjectStats: SubjectStats[];
  dailyTotals: DailyStudyTotal[];
  weeklyGoalHours: number;
  onLogFirstClick: () => void;
}

export const StudyCharts: React.FC<StudyChartsProps> = ({
  subjectStats,
  dailyTotals,
  weeklyGoalHours,
  onLogFirstClick,
}) => {
  const [scope, setScope] = useState<'week' | 'all'>('week');

  const chartItems = subjectStats
    .map((stat) => ({
      subject: stat.subject,
      minutes: scope === 'week' ? stat.weeklyMinutes : stat.totalMinutes,
      avgConfidence: stat.avgConfidence,
      sessionCount: stat.sessionCount,
    }))
    .filter((item) => item.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);

  const totalScopeMinutes = chartItems.reduce((sum, item) => sum + item.minutes, 0);
  const maxSubjectMinutes = chartItems.reduce((max, item) => Math.max(max, item.minutes), 0);

  const dailyTargetMinutes = Math.round((weeklyGoalHours * 60) / 7);
  const maxDailyMinutes = Math.max(
    dailyTargetMinutes,
    ...dailyTotals.map((d) => d.minutes),
    60,
  );

  return (
    <section aria-labelledby="charts-heading" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Subject Breakdown Chart */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="charts-heading" className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Study time per subject
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {scope === 'week' ? 'Last 7 days breakdown' : 'All recorded sessions'}
            </p>
          </div>

          <div
            role="group"
            aria-label="Chart time range"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1"
          >
            <button
              type="button"
              onClick={() => setScope('week')}
              aria-pressed={scope === 'week'}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scope === 'week'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Last 7 days
            </button>
            <button
              type="button"
              onClick={() => setScope('all')}
              aria-pressed={scope === 'all'}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scope === 'all'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              All time
            </button>
          </div>
        </div>

        {chartItems.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 px-4 py-10 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No study time logged {scope === 'week' ? 'in the last 7 days' : 'yet'}.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Log a session to compare study hours and confidence across subjects.
            </p>
            <button
              type="button"
              onClick={onLogFirstClick}
              className="mt-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-4 py-2 text-xs font-medium text-[var(--accent-contrast)] transition-colors cursor-pointer"
            >
              Log First Session
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-4" data-testid="subject-chart">
            {chartItems.map((item) => {
              const widthPct = maxSubjectMinutes > 0 ? Math.max(4, Math.round((item.minutes / maxSubjectMinutes) * 100)) : 0;
              const sharePct = totalScopeMinutes > 0 ? Math.round((item.minutes / totalScopeMinutes) * 100) : 0;
              const isWeak = item.avgConfidence <= 2.5;

              return (
                <div key={item.subject} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="font-medium text-slate-900 dark:text-slate-100 truncate">{item.subject}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                        {item.avgConfidence.toFixed(1)}/5 confidence
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2 font-mono text-xs tabular-nums shrink-0">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {formatMinutesReadable(item.minutes)}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">({sharePct}%)</span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${isWeak ? 'bg-amber-500' : ''}`}
                      style={{
                        width: `${widthPct}%`,
                        ...(isWeak ? {} : { backgroundColor: 'var(--accent)' }),
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 7-Day Daily Activity Chart */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 lg:col-span-5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Daily study activity
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              Pace: ~{formatMinutesReadable(dailyTargetMinutes)}/day
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Minutes studied each day over the last 7 days
          </p>
        </div>

        <div className="mt-6" data-testid="daily-activity-chart">
          <div className="grid grid-cols-7 gap-2 mb-1.5">
            {dailyTotals.map((day) => (
              <div key={`${day.date}-top`} className="text-center font-mono text-[11px] font-medium text-slate-600 dark:text-slate-400 tabular-nums min-h-[16px]">
                {day.minutes > 0 ? `${day.minutes}m` : ''}
              </div>
            ))}
          </div>

          <div className="relative h-32">
            {dailyTargetMinutes > 0 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-slate-400/70 dark:border-slate-500/70"
                style={{
                  bottom: `${Math.min(100, Math.round((dailyTargetMinutes / maxDailyMinutes) * 100))}%`,
                }}
              />
            )}

            <div className="grid h-full grid-cols-7 gap-2">
              {dailyTotals.map((day) => {
                const barHeightPct =
                  day.minutes > 0 ? Math.max(8, Math.round((day.minutes / maxDailyMinutes) * 100)) : 0;
                const isToday = day.label === 'Today';
                return (
                  <div key={day.date} className="flex h-full justify-center">
                    <div className="flex h-full w-full max-w-[36px] items-end overflow-hidden rounded-t-md bg-slate-100/80 dark:bg-slate-800">
                      <div
                        title={`${day.date}: ${day.minutes} minutes`}
                        className={`w-full rounded-t-md transition-all duration-300 ${
                          day.minutes === 0
                            ? 'bg-transparent'
                            : isToday
                              ? ''
                              : 'bg-slate-700 dark:bg-slate-500'
                        }`}
                        style={{
                          height: `${barHeightPct}%`,
                          ...(day.minutes > 0 && isToday ? { backgroundColor: 'var(--accent)' } : {}),
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 mt-2">
            {dailyTotals.map((day) => (
              <div
                key={`${day.date}-label`}
                className={`text-center text-[11px] whitespace-nowrap ${
                  day.label === 'Today'
                    ? 'font-semibold text-[var(--accent-text)]'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {day.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
