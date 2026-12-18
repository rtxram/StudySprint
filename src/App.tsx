/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { GoalAndMetrics } from './components/GoalAndMetrics';
import { SessionForm } from './components/SessionForm';
import { SessionHistory } from './components/SessionHistory';
import { SmartAlertsPanel } from './components/SmartAlertsPanel';
import { StudyCharts } from './components/StudyCharts';
import { StudyTools } from './components/StudyTools';
import { TopBar } from './components/TopBar';
import type { ConfidenceRating, ExamCountdown, StudyAppData, StudySession } from './types/study';
import { createSeedData, loadAppData, saveAppData } from './utils/storage';
import {
  computeDailyTotals,
  computeStudyStreak,
  computeSubjectStats,
  generateSmartAlerts,
  getLocalTodayISO,
  getWeakestSubject,
  getWeeklyTotalMinutes,
} from './utils/studyLogic';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const todayStr = getLocalTodayISO();
  const [appData, setAppData] = useState<StudyAppData>(() => loadAppData(todayStr));
  const [deletedBanner, setDeletedBanner] = useState<{ session: StudySession } | null>(null);
  const [prefillSignal, setPrefillSignal] = useState<{
    subject?: string;
    minutes?: number;
    nonce: number;
  }>();

  const logSectionRef = useRef<HTMLElement | null>(null);
  const subjectInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    saveAppData(appData);
  }, [appData]);

  const weeklyMinutes = useMemo(
    () => getWeeklyTotalMinutes(appData.sessions, todayStr),
    [appData.sessions, todayStr],
  );

  const subjectStats = useMemo(
    () => computeSubjectStats(appData.sessions, todayStr),
    [appData.sessions, todayStr],
  );

  const weakestSubject = useMemo(
    () => getWeakestSubject(subjectStats),
    [subjectStats],
  );

  const dailyTotals = useMemo(
    () => computeDailyTotals(appData.sessions, todayStr),
    [appData.sessions, todayStr],
  );

  const studyStreak = useMemo(
    () => computeStudyStreak(appData.sessions, todayStr),
    [appData.sessions, todayStr],
  );

  const smartAlerts = useMemo(
    () => generateSmartAlerts(appData.sessions, appData.weeklyGoalHours, todayStr),
    [appData.sessions, appData.weeklyGoalHours, todayStr],
  );

  const availableSubjects = useMemo(() => {
    const unique = new Map<string, string>();
    for (const s of appData.sessions) {
      const trimmed = s.subject.trim();
      if (trimmed && !unique.has(trimmed.toLowerCase())) {
        unique.set(trimmed.toLowerCase(), trimmed);
      }
    }
    return Array.from(unique.values()).sort((a, b) => a.localeCompare(b));
  }, [appData.sessions]);

  const focusLogForm = () => {
    logSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      subjectInputRef.current?.focus();
    }, 200);
  };

  const handleAddSession = (values: {
    date: string;
    subject: string;
    topic: string;
    minutes: number;
    confidence: ConfidenceRating;
  }) => {
    const now = Date.now();
    const newSession: StudySession = {
      id: createId('session'),
      ...values,
      createdAt: now,
      updatedAt: now,
    };
    setAppData((prev) => ({
      ...prev,
      sessions: [newSession, ...prev.sessions],
    }));
    setDeletedBanner(null);
  };

  const handleEditSession = (
    id: string,
    updated: {
      date: string;
      subject: string;
      topic: string;
      minutes: number;
      confidence: ConfidenceRating;
    },
  ) => {
    setAppData((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === id
          ? {
              ...s,
              ...updated,
              updatedAt: Date.now(),
            }
          : s,
      ),
    }));
  };

  const handleDeleteSession = (id: string) => {
    const target = appData.sessions.find((s) => s.id === id);
    if (!target) return;
    setAppData((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== id),
    }));
    setDeletedBanner({ session: target });
  };

  const handleUndoDelete = () => {
    if (!deletedBanner) return;
    setAppData((prev) => ({
      ...prev,
      sessions: [deletedBanner.session, ...prev.sessions],
    }));
    setDeletedBanner(null);
  };

  const handleUpdateGoal = (newGoalHours: number) => {
    setAppData((prev) => ({
      ...prev,
      weeklyGoalHours: newGoalHours,
    }));
  };

  const handleResetSampleData = () => {
    setAppData(createSeedData(todayStr));
    setDeletedBanner(null);
  };

  const handleClearAllSessions = () => {
    setAppData((prev) => ({
      ...prev,
      sessions: [],
    }));
    setDeletedBanner(null);
  };

  const handleQuickLogSubject = (subject: string) => {
    setPrefillSignal({ subject, nonce: Date.now() });
    focusLogForm();
  };

  const handleApplyTimerMinutes = (minutes: number) => {
    setPrefillSignal({ minutes, nonce: Date.now() });
    focusLogForm();
  };

  const handleAddExam = (exam: Omit<ExamCountdown, 'id'>) => {
    setAppData((prev) => ({
      ...prev,
      exams: [...prev.exams, { id: createId('exam'), ...exam }],
    }));
  };

  const handleDeleteExam = (id: string) => {
    setAppData((prev) => ({
      ...prev,
      exams: prev.exams.filter((e) => e.id !== id),
    }));
  };

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar onQuickLogClick={focusLogForm} />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
        <GoalAndMetrics
          weeklyMinutes={weeklyMinutes}
          weeklyGoalHours={appData.weeklyGoalHours}
          weakestSubject={weakestSubject}
          studyStreak={studyStreak}
          totalSessions={appData.sessions.length}
          todayStr={todayStr}
          onUpdateGoal={handleUpdateGoal}
        />

        <SmartAlertsPanel
          alerts={smartAlerts}
          onQuickLogSubject={handleQuickLogSubject}
        />

        <StudyCharts
          subjectStats={subjectStats}
          dailyTotals={dailyTotals}
          weeklyGoalHours={appData.weeklyGoalHours}
          onLogFirstClick={focusLogForm}
        />

        {/* Add Study Session Form + Quick Guide */}
        <section
          id="log-session"
          ref={logSectionRef}
          aria-labelledby="log-session-heading"
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <div>
              <h2 id="log-session-heading" className="font-display text-lg font-semibold text-slate-900">
                Log a study session
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Record your date, subject, study duration, and confidence rating (1–5)
              </p>
            </div>
            <span className="text-xs text-slate-500">Saved locally in your browser</span>
          </div>

          <SessionForm
            mode="create"
            todayStr={todayStr}
            availableSubjects={availableSubjects}
            prefillSignal={prefillSignal}
            onSubmit={handleAddSession}
            subjectInputRef={subjectInputRef}
          />
        </section>

        <SessionHistory
          sessions={appData.sessions}
          availableSubjects={availableSubjects}
          todayStr={todayStr}
          deletedBanner={deletedBanner}
          onEditSession={handleEditSession}
          onDeleteSession={handleDeleteSession}
          onUndoDelete={handleUndoDelete}
          onResetSampleData={handleResetSampleData}
          onClearAllSessions={handleClearAllSessions}
          onLogFirstClick={focusLogForm}
        />

        <StudyTools
          exams={appData.exams}
          todayStr={todayStr}
          onAddExam={handleAddExam}
          onDeleteExam={handleDeleteExam}
          onApplyTimerMinutes={handleApplyTimerMinutes}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>StudySprint · Personal Study Planner</p>
          <p>Data stays in your browser (localStorage). No account required.</p>
        </div>
      </footer>
    </div>
  );
}
