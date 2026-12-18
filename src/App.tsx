/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnalyticsView } from './components/AnalyticsView';
import { BottomNav } from './components/BottomNav';
import { CoachView } from './components/CoachView';
import { FocusView, LONG_BREAK_MINUTES, SHORT_BREAK_MINUTES, type FocusTimerMode } from './components/FocusView';
import { GoalAndMetrics } from './components/GoalAndMetrics';
import { SessionForm } from './components/SessionForm';
import { SessionHistory } from './components/SessionHistory';
import { SmartAlertsPanel } from './components/SmartAlertsPanel';
import { StudyCharts } from './components/StudyCharts';
import { StudyTools } from './components/StudyTools';
import { TopBar } from './components/TopBar';
import type {
  AppTab,
  CoachAction,
  ConfidenceRating,
  ExamCountdown,
  StudyAppData,
  StudySession,
  ThemePreferences,
} from './types/study';
import { createSeedData, loadAppData, saveAppData } from './utils/storage';
import {
  computeAchievements,
  computeBestStreak,
  computeConfidenceDistribution,
  computeDailyTotals,
  computeLongestSession,
  computeStudyStreak,
  computeSubjectStats,
  computeWeeklyConsistency,
  generateCoachPlan,
  generateSmartAlerts,
  getLocalTodayISO,
  getOverallConfidence,
  getTodayMinutes,
  getTodaySessionCount,
  getWeakestSubject,
  getWeeklyTotalMinutes,
} from './utils/studyLogic';
import {
  applyThemeToDocument,
  loadThemePreferences,
  normalizeHex,
  saveThemePreferences,
} from './utils/theme';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const todayStr = getLocalTodayISO();
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [appData, setAppData] = useState<StudyAppData>(() => loadAppData(todayStr));
  const [themePrefs, setThemePrefs] = useState<ThemePreferences>(() => loadThemePreferences());
  const [deletedBanner, setDeletedBanner] = useState<{ session: StudySession } | null>(null);
  const [prefillSignal, setPrefillSignal] = useState<{
    subject?: string;
    topic?: string;
    minutes?: number;
    nonce: number;
  }>();

  // Persistent Focus timer state across tabs
  const [focusMode, setFocusMode] = useState<FocusTimerMode>('focus');
  const [focusMinutes, setFocusMinutes] = useState<number>(25);
  const [focusRunning, setFocusRunning] = useState<boolean>(false);
  const [focusElapsedSeconds, setFocusElapsedSeconds] = useState<number>(0);
  const [focusSubject, setFocusSubject] = useState<string>('');
  const [focusTopic, setFocusTopic] = useState<string>('');

  const logSectionRef = useRef<HTMLElement | null>(null);
  const goalSectionRef = useRef<HTMLDivElement | null>(null);
  const subjectInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    saveAppData(appData);
  }, [appData]);

  useEffect(() => {
    applyThemeToDocument(themePrefs);
    saveThemePreferences(themePrefs);
  }, [themePrefs]);

  // Live focus countdown tick
  useEffect(() => {
    if (!focusRunning) return;
    const targetSeconds =
      (focusMode === 'short-break'
        ? SHORT_BREAK_MINUTES
        : focusMode === 'long-break'
          ? LONG_BREAK_MINUTES
          : focusMinutes) * 60;

    const id = window.setInterval(() => {
      setFocusElapsedSeconds((prev) => {
        if (prev + 1 >= targetSeconds) {
          setFocusRunning(false);
          return targetSeconds;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusRunning, focusMode, focusMinutes]);

  const todayMinutes = useMemo(
    () => getTodayMinutes(appData.sessions, todayStr),
    [appData.sessions, todayStr],
  );

  const todaySessionCount = useMemo(
    () => getTodaySessionCount(appData.sessions, todayStr),
    [appData.sessions, todayStr],
  );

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

  const bestStreak = useMemo(
    () => computeBestStreak(appData.sessions),
    [appData.sessions],
  );

  const longestSession = useMemo(
    () => computeLongestSession(appData.sessions),
    [appData.sessions],
  );

  const overallConfidence = useMemo(
    () => getOverallConfidence(appData.sessions),
    [appData.sessions],
  );

  const confidenceDistribution = useMemo(
    () => computeConfidenceDistribution(appData.sessions),
    [appData.sessions],
  );

  const weeklyConsistency = useMemo(
    () => computeWeeklyConsistency(appData.sessions, todayStr),
    [appData.sessions, todayStr],
  );

  const smartAlerts = useMemo(
    () => generateSmartAlerts(appData.sessions, appData.weeklyGoalHours, todayStr),
    [appData.sessions, appData.weeklyGoalHours, todayStr],
  );

  const achievements = useMemo(
    () => computeAchievements(appData.sessions, appData.weeklyGoalHours, todayStr),
    [appData.sessions, appData.weeklyGoalHours, todayStr],
  );

  const coachPlan = useMemo(
    () => generateCoachPlan(appData.sessions, appData.exams, appData.weeklyGoalHours, todayStr),
    [appData.sessions, appData.exams, appData.weeklyGoalHours, todayStr],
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

  const scrollToLogForm = () => {
    setActiveTab('dashboard');
    window.setTimeout(() => {
      logSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => {
        subjectInputRef.current?.focus();
      }, 150);
    }, 50);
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

  const handleQuickLogSubject = (subject?: string, minutes?: number) => {
    if (subject !== undefined || minutes !== undefined) {
      setPrefillSignal({ subject, minutes, nonce: Date.now() });
    }
    scrollToLogForm();
  };

  const handleApplyTimerSession = (payload: {
    minutes: number;
    subject?: string;
    topic?: string;
  }) => {
    setFocusRunning(false);
    setPrefillSignal({
      subject: payload.subject,
      topic: payload.topic,
      minutes: payload.minutes,
      nonce: Date.now(),
    });
    scrollToLogForm();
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

  const handleCoachAction = (action: CoachAction) => {
    if (action.type === 'log-subject') {
      handleQuickLogSubject(action.subject, action.minutes);
    } else if (action.type === 'open-focus') {
      setFocusMode('focus');
      setFocusRunning(false);
      setFocusElapsedSeconds(0);
      if (action.minutes) {
        setFocusMinutes(Math.max(5, Math.min(180, action.minutes)));
      }
      setActiveTab('focus');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action.type === 'open-dashboard-goal') {
      setActiveTab('dashboard');
      window.setTimeout(() => {
        goalSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 50);
    }
  };

  const handleTabChange = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      id="top"
      className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-24 transition-colors"
    >
      <TopBar
        darkMode={themePrefs.darkMode}
        accentHex={themePrefs.accentHex}
        onToggleDarkMode={() =>
          setThemePrefs((prev) => ({ ...prev, darkMode: !prev.darkMode }))
        }
        onChangeAccentHex={(hex) =>
          setThemePrefs((prev) => ({ ...prev, accentHex: normalizeHex(hex) }))
        }
        onQuickLogClick={scrollToLogForm}
      />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'dashboard' && (
          <>
            <GoalAndMetrics
              todayMinutes={todayMinutes}
              todaySessionCount={todaySessionCount}
              weeklyMinutes={weeklyMinutes}
              weeklyGoalHours={appData.weeklyGoalHours}
              weakestSubject={weakestSubject}
              studyStreak={studyStreak}
              overallConfidence={overallConfidence}
              totalSessions={appData.sessions.length}
              todayStr={todayStr}
              goalSectionRef={goalSectionRef}
              onUpdateGoal={handleUpdateGoal}
              onLogWeakestSubject={(subject) => handleQuickLogSubject(subject)}
            />

            <SmartAlertsPanel
              alerts={smartAlerts}
              onQuickLogSubject={(subject) => handleQuickLogSubject(subject)}
            />

            <StudyCharts
              subjectStats={subjectStats}
              dailyTotals={dailyTotals}
              weeklyGoalHours={appData.weeklyGoalHours}
              onLogFirstClick={scrollToLogForm}
            />

            {/* Add Study Session Form */}
            <section
              id="log-session"
              ref={logSectionRef}
              aria-labelledby="log-session-heading"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6"
            >
              <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <div>
                  <h2 id="log-session-heading" className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Log a study session
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Record your date, subject, study duration, and confidence rating (1–5)
                  </p>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">Saved locally in your browser</span>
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
              onLogFirstClick={scrollToLogForm}
            />

            <StudyTools
              exams={appData.exams}
              todayStr={todayStr}
              onAddExam={handleAddExam}
              onDeleteExam={handleDeleteExam}
            />
          </>
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView
            sessions={appData.sessions}
            subjectStats={subjectStats}
            dailyTotals={dailyTotals}
            weeklyGoalHours={appData.weeklyGoalHours}
            bestStreak={bestStreak}
            longestSession={longestSession}
            overallConfidence={overallConfidence}
            confidenceDistribution={confidenceDistribution}
            weeklyConsistency={weeklyConsistency}
            achievements={achievements}
            onLogFirstClick={scrollToLogForm}
          />
        )}

        {activeTab === 'focus' && (
          <FocusView
            mode={focusMode}
            focusMinutes={focusMinutes}
            running={focusRunning}
            elapsedSeconds={focusElapsedSeconds}
            focusSubject={focusSubject}
            focusTopic={focusTopic}
            availableSubjects={availableSubjects}
            onChangeFocusSubject={setFocusSubject}
            onChangeFocusTopic={setFocusTopic}
            onSelectMode={(nextMode) => {
              setFocusRunning(false);
              setFocusElapsedSeconds(0);
              setFocusMode(nextMode);
            }}
            onChangeFocusMinutes={(mins) => {
              setFocusRunning(false);
              setFocusElapsedSeconds(0);
              setFocusMode('focus');
              setFocusMinutes(mins);
            }}
            onToggleRunning={() => setFocusRunning((r) => !r)}
            onReset={() => {
              setFocusRunning(false);
              setFocusElapsedSeconds(0);
            }}
            onApplyTimerSession={handleApplyTimerSession}
          />
        )}

        {activeTab === 'coach' && (
          <CoachView plan={coachPlan} onExecuteAction={handleCoachAction} />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>StudySprint · Personal Study Planner</p>
          <p>Data stays in your browser (localStorage). No account required.</p>
        </div>
      </footer>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={handleTabChange}
        focusRunning={focusRunning}
      />
    </div>
  );
}
