import React, { useState } from 'react';
import { Pencil, RotateCcw, Search, Trash2, Undo2, X } from 'lucide-react';
import type { ConfidenceRating, StudyFilters, StudySession } from '../types/study';
import {
  addDaysISO,
  filterSessions,
  formatDisplayDate,
  formatMinutesReadable,
} from '../utils/studyLogic';
import { SessionForm } from './SessionForm';

interface SessionHistoryProps {
  sessions: StudySession[];
  availableSubjects: string[];
  todayStr: string;
  deletedBanner: { session: StudySession } | null;
  onEditSession: (
    id: string,
    updated: {
      date: string;
      subject: string;
      topic: string;
      minutes: number;
      confidence: ConfidenceRating;
    },
  ) => void;
  onDeleteSession: (id: string) => void;
  onUndoDelete: () => void;
  onResetSampleData: () => void;
  onClearAllSessions: () => void;
  onLogFirstClick: () => void;
}

export const SessionHistory: React.FC<SessionHistoryProps> = ({
  sessions,
  availableSubjects,
  todayStr,
  deletedBanner,
  onEditSession,
  onDeleteSession,
  onUndoDelete,
  onResetSampleData,
  onClearAllSessions,
  onLogFirstClick,
}) => {
  const [filters, setFilters] = useState<StudyFilters>({
    search: '',
    subject: 'ALL',
    startDate: '',
    endDate: '',
  });
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const filtered = filterSessions(sessions, filters);
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.subject !== 'ALL' ||
    filters.startDate !== '' ||
    filters.endDate !== '';

  const clearFilters = () => {
    setFilters({
      search: '',
      subject: 'ALL',
      startDate: '',
      endDate: '',
    });
  };

  const applyLast7DaysFilter = () => {
    setFilters((prev) => ({
      ...prev,
      startDate: addDaysISO(todayStr, -6),
      endDate: todayStr,
    }));
  };

  const confidenceColor = (rating: number) => {
    if (rating <= 2) return 'text-red-700 dark:text-red-400 font-semibold';
    if (rating === 3) return 'text-amber-700 dark:text-amber-400 font-semibold';
    return 'text-emerald-700 dark:text-emerald-400 font-semibold';
  };

  return (
    <section
      id="history"
      aria-labelledby="history-heading"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="history-heading" className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Saved study history
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Showing {filtered.length} of {sessions.length} saved{' '}
            {sessions.length === 1 ? 'session' : 'sessions'}, newest first
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onResetSampleData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Load Sample Data</span>
          </button>

          {sessions.length > 0 && !confirmClearAll && (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-red-700 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-800 transition-colors cursor-pointer"
            >
              Clear All
            </button>
          )}

          {confirmClearAll && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClearAllSessions();
                  setConfirmClearAll(false);
                }}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 cursor-pointer"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Undo delete banner */}
      {deletedBanner && (
        <div
          role="status"
          data-testid="undo-banner"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-sm"
        >
          <span className="text-slate-700 dark:text-slate-300">
            Deleted <strong className="font-medium text-slate-900 dark:text-slate-100">{deletedBanner.session.subject}</strong> session (
            {formatMinutesReadable(deletedBanner.session.minutes)}).
          </span>
          <button
            type="button"
            onClick={onUndoDelete}
            className="inline-flex items-center gap-1 font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Undo</span>
          </button>
        </div>
      )}

      {/* Search and Filter Controls */}
      <div className="mt-4 grid grid-cols-1 gap-3 border-y border-slate-100 dark:border-slate-800 py-4 sm:grid-cols-2 lg:grid-cols-12">
        {/* Search */}
        <div className="lg:col-span-4">
          <label htmlFor="history-search" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Search subject or topic
          </label>
          <div className="relative mt-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="history-search"
              type="search"
              placeholder="Search e.g. Algebra, Science..."
              value={filters.search}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 py-2 pl-9 pr-3 text-sm text-slate-900 dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]"
            />
          </div>
        </div>

        {/* Subject filter */}
        <div className="lg:col-span-3">
          <label htmlFor="history-subject-filter" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Subject
          </label>
          <select
            id="history-subject-filter"
            value={filters.subject}
            onChange={(e) => setFilters((prev) => ({ ...prev, subject: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]"
          >
            <option value="ALL">All subjects</option>
            {availableSubjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        {/* Date range from */}
        <div className="lg:col-span-2">
          <label htmlFor="history-start-date" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            From date
          </label>
          <input
            id="history-start-date"
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters((prev) => ({ ...prev, startDate: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]"
          />
        </div>

        {/* Date range to */}
        <div className="lg:col-span-2">
          <label htmlFor="history-end-date" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            To date
          </label>
          <input
            id="history-end-date"
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters((prev) => ({ ...prev, endDate: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]"
          />
        </div>

        {/* Quick range / clear */}
        <div className="flex items-end gap-2 lg:col-span-1">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap cursor-pointer"
            >
              Reset
            </button>
          ) : (
            <button
              type="button"
              onClick={applyLast7DaysFilter}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap cursor-pointer"
            >
              7 Days
            </button>
          )}
        </div>
      </div>

      {/* History Content */}
      {sessions.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 px-4 py-10 text-center">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">No study sessions saved yet</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Sessions you log are stored locally in your browser and persist across refreshes.
          </p>
          <button
            type="button"
            onClick={onLogFirstClick}
            className="mt-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-4 py-2 text-xs font-medium text-[var(--accent-contrast)] cursor-pointer"
          >
            Log First Session
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 px-4 py-8 text-center">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">No matching study sessions</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try adjusting your search query, subject filter, or date range.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm" data-testid="history-table">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 px-4">Subject &amp; topic</th>
                  <th className="py-2.5 px-4 text-right">Duration</th>
                  <th className="py-2.5 px-4 text-right">Confidence</th>
                  <th className="py-2.5 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((session) => (
                  <tr key={session.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 pr-4 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {formatDisplayDate(session.date, todayStr)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-baseline gap-2">
                        <span className="font-medium text-slate-900 dark:text-slate-100">{session.subject}</span>
                        {session.topic && (
                          <>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                            <span className="text-slate-600 dark:text-slate-400">{session.topic}</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-sm font-medium text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                      {formatMinutesReadable(session.minutes)}
                    </td>
                    <td className={`py-3 px-4 text-right font-mono text-xs tabular-nums whitespace-nowrap ${confidenceColor(session.confidence)}`}>
                      {session.confidence} / 5
                    </td>
                    <td className="py-3 pl-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingSession(session)}
                          aria-label={`Edit ${session.subject} session on ${session.date}`}
                          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteSession(session.id)}
                          aria-label={`Delete ${session.subject} session on ${session.date}`}
                          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List View */}
          <ul className="mt-4 divide-y divide-slate-200 dark:divide-slate-800 md:hidden" data-testid="history-mobile-list">
            {filtered.map((session) => (
              <li key={session.id} className="py-3.5 first:pt-1 last:pb-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {session.subject}
                      {session.topic ? ` · ${session.topic}` : ''}
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                      <span>{formatDisplayDate(session.date, todayStr)}</span>
                      <span aria-hidden="true" className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                      <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
                        {formatMinutesReadable(session.minutes)}
                      </span>
                      <span aria-hidden="true" className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                      <span className={`font-mono ${confidenceColor(session.confidence)}`}>
                        {session.confidence}/5 confidence
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingSession(session)}
                    aria-label={`Edit ${session.subject} session on ${session.date}`}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSession(session.id)}
                    aria-label={`Delete ${session.subject} session on ${session.date}`}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {/* Edit Modal */}
      {editingSession && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 id="edit-modal-title" className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Edit study session
              </h3>
              <button
                type="button"
                onClick={() => setEditingSession(null)}
                aria-label="Close edit dialog"
                className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <SessionForm
              mode="edit"
              todayStr={todayStr}
              availableSubjects={availableSubjects}
              initialValues={{
                date: editingSession.date,
                subject: editingSession.subject,
                topic: editingSession.topic,
                minutes: String(editingSession.minutes),
                confidence: editingSession.confidence,
              }}
              onSubmit={(updated) => {
                onEditSession(editingSession.id, updated);
                setEditingSession(null);
              }}
              onCancel={() => setEditingSession(null)}
            />
          </div>
        </div>
      )}
    </section>
  );
};
