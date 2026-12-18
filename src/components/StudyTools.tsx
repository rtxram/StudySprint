import React, { useEffect, useState } from 'react';
import { CalendarClock, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { ExamCountdown } from '../types/study';
import { diffDaysISO, formatDisplayDate, parseISODateStrict } from '../utils/studyLogic';

interface StudyToolsProps {
  exams: ExamCountdown[];
  todayStr: string;
  onAddExam: (exam: Omit<ExamCountdown, 'id'>) => void;
  onDeleteExam: (id: string) => void;
  onApplyTimerMinutes: (minutes: number) => void;
}

export const StudyTools: React.FC<StudyToolsProps> = ({
  exams,
  todayStr,
  onAddExam,
  onDeleteExam,
  onApplyTimerMinutes,
}) => {
  // Focus Timer state (25-minute Pomodoro or Stopwatch)
  const [timerMode, setTimerMode] = useState<'pomodoro' | 'stopwatch'>('pomodoro');
  const [running, setRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const POMODORO_SECONDS = 25 * 60;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        if (timerMode === 'pomodoro' && prev + 1 >= POMODORO_SECONDS) {
          setRunning(false);
          return POMODORO_SECONDS;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, timerMode, POMODORO_SECONDS]);

  const displaySeconds =
    timerMode === 'pomodoro' ? Math.max(0, POMODORO_SECONDS - elapsedSeconds) : elapsedSeconds;
  const mins = String(Math.floor(displaySeconds / 60)).padStart(2, '0');
  const secs = String(displaySeconds % 60).padStart(2, '0');

  const loggableMinutes = Math.max(1, Math.round(elapsedSeconds / 60));

  // Exam Countdown form state
  const [examTitle, setExamTitle] = useState('');
  const [examSubject, setExamSubject] = useState('');
  const [examDate, setExamDate] = useState('');
  const [examError, setExamError] = useState<string | null>(null);

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    const title = examTitle.trim();
    const subject = examSubject.trim();
    const date = examDate.trim();
    if (!title || !subject || !date) {
      setExamError('Enter exam name, subject, and date.');
      return;
    }
    if (!parseISODateStrict(date)) {
      setExamError('Enter a valid calendar date.');
      return;
    }
    onAddExam({ title, subject, examDate: date });
    setExamTitle('');
    setExamSubject('');
    setExamDate('');
    setExamError(null);
  };

  const sortedExams = [...exams].sort((a, b) => a.examDate.localeCompare(b.examDate));

  return (
    <section
      id="study-tools"
      aria-labelledby="study-tools-heading"
      className="grid grid-cols-1 gap-6 lg:grid-cols-2"
    >
      {/* Focus Timer */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="study-tools-heading" className="font-display text-lg font-semibold text-slate-900">
                Focus timer
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Track a live session and transfer elapsed minutes to your log
              </p>
            </div>

            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setElapsedSeconds(0);
                  setTimerMode('pomodoro');
                }}
                aria-pressed={timerMode === 'pomodoro'}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  timerMode === 'pomodoro'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                25m Focus
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setElapsedSeconds(0);
                  setTimerMode('stopwatch');
                }}
                aria-pressed={timerMode === 'stopwatch'}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  timerMode === 'stopwatch'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Stopwatch
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-slate-100 bg-slate-50 py-6">
            <span
              data-testid="focus-timer-display"
              className="font-mono text-4xl font-semibold tracking-tight text-slate-900 tabular-nums"
            >
              {mins}:{secs}
            </span>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {elapsedSeconds > 0
                ? `${Math.floor(elapsedSeconds / 60)}m ${elapsedSeconds % 60}s elapsed`
                : timerMode === 'pomodoro'
                  ? '25-minute countdown ready'
                  : 'Count up from 00:00'}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {running ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{elapsedSeconds > 0 ? 'Resume' : 'Start'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setElapsedSeconds(0);
              }}
              aria-label="Reset focus timer"
              className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          <button
            type="button"
            disabled={elapsedSeconds === 0}
            onClick={() => onApplyTimerMinutes(loggableMinutes)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Use {elapsedSeconds > 0 ? `${loggableMinutes}m` : 'Time'} in Log</span>
          </button>
        </div>
      </div>

      {/* Exam Countdown */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Exam countdown
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Keep upcoming tests visible alongside your weekly study logs
            </p>
          </div>
          <CalendarClock className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
        </div>

        <ul className="mt-4 divide-y divide-slate-100" data-testid="exam-countdown-list">
          {sortedExams.length === 0 ? (
            <li className="py-4 text-xs text-slate-500">
              No exams scheduled yet. Add an upcoming exam date below.
            </li>
          ) : (
            sortedExams.map((exam) => {
              const daysLeft = diffDaysISO(exam.examDate, todayStr);
              const countdownText =
                daysLeft > 1
                  ? `in ${daysLeft} days`
                  : daysLeft === 1
                    ? 'Tomorrow'
                    : daysLeft === 0
                      ? 'Today'
                      : `${Math.abs(daysLeft)}d ago`;

              return (
                <li key={exam.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{exam.title}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      <span>{exam.subject}</span>
                      <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                      <span>{formatDisplayDate(exam.examDate, todayStr)}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        daysLeft >= 0 && daysLeft <= 7 ? 'text-amber-700' : 'text-slate-700'
                      }`}
                    >
                      {countdownText}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteExam(exam.id)}
                      aria-label={`Remove ${exam.title}`}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })
          )}
        </ul>

        <form onSubmit={handleAddExam} noValidate className="mt-4 space-y-2 border-t border-slate-100 pt-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <div>
              <label htmlFor="exam-title" className="sr-only">
                Exam title
              </label>
              <input
                id="exam-title"
                type="text"
                placeholder="Exam name"
                value={examTitle}
                onChange={(e) => {
                  setExamTitle(e.target.value);
                  if (examError) setExamError(null);
                }}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="exam-subject" className="sr-only">
                Exam subject
              </label>
              <input
                id="exam-subject"
                type="text"
                placeholder="Subject"
                value={examSubject}
                onChange={(e) => {
                  setExamSubject(e.target.value);
                  if (examError) setExamError(null);
                }}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <label htmlFor="exam-date" className="sr-only">
                Exam date
              </label>
              <input
                id="exam-date"
                type="date"
                value={examDate}
                onChange={(e) => {
                  setExamDate(e.target.value);
                  if (examError) setExamError(null);
                }}
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Add exam countdown"
                className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>
          {examError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {examError}
            </p>
          )}
        </form>
      </div>
    </section>
  );
};
