import React from 'react';
import { ArrowRight, Bell, CheckCircle2, Compass } from 'lucide-react';
import type { CoachAction, CoachPlan } from '../types/study';

interface CoachViewProps {
  plan: CoachPlan;
  onExecuteAction: (action: CoachAction) => void;
}

export const CoachView: React.FC<CoachViewProps> = ({ plan, onExecuteAction }) => {
  return (
    <div className="space-y-8" data-testid="coach-page">
      {/* Coach Header */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-text)]">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Study Coach
              </h1>
              <span className="text-xs font-medium text-[var(--accent-text)]">
                · {plan.readinessLabel}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{plan.summary}</p>
          </div>
        </div>
      </div>

      {/* Coach Recommendations + Reminders Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Action Cards */}
        <section aria-labelledby="coach-actions-heading" className="space-y-4 lg:col-span-7">
          <h2 id="coach-actions-heading" className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Recommended next steps
          </h2>

          <div className="space-y-3" data-testid="coach-advice-list">
            {plan.advices.map((advice) => {
              const priorityBadge =
                advice.priority === 'high'
                  ? 'text-amber-700 dark:text-amber-400'
                  : advice.priority === 'positive'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-[var(--accent-text)]';

              const priorityText =
                advice.priority === 'high'
                  ? 'High priority'
                  : advice.priority === 'positive'
                    ? 'On track'
                    : 'Recommended';

              return (
                <article
                  key={advice.id}
                  data-testid={`coach-card-${advice.id}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className={`font-semibold ${priorityBadge}`}>
                      {advice.category} · {priorityText}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    {advice.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {advice.message}
                  </p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {advice.rationale}
                  </p>

                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => onExecuteAction(advice.cta)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-4 py-2 text-xs font-medium text-[var(--accent-contrast)] transition-colors min-h-[40px] cursor-pointer"
                    >
                      <span>{advice.cta.label}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Reminders Panel */}
        <section aria-labelledby="coach-reminders-heading" className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 id="coach-reminders-heading" className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Study reminders
            </h2>
            <Bell className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800" data-testid="coach-reminders-list">
            {plan.reminders.map((rem) => (
              <div key={rem.id} className="flex items-center justify-between gap-3 p-4">
                <div className="flex items-start gap-3 min-w-0">
                  {rem.urgency === 'done' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Bell
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        rem.urgency === 'urgent'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-[var(--accent-text)]'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{rem.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{rem.dueLabel}</p>
                  </div>
                </div>

                {rem.cta && (
                  <button
                    type="button"
                    onClick={() => onExecuteAction(rem.cta!)}
                    className="shrink-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-[var(--accent-text)] hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors min-h-[36px] whitespace-nowrap cursor-pointer"
                  >
                    {rem.cta.label}
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
