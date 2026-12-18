import React, { useState } from 'react';
import { CalendarClock, Trash2 } from 'lucide-react';
import type { ExamCountdown } from '../types/study';
import { diffDaysISO, formatDisplayDate, parseISODateStrict } from '../utils/studyLogic';

interface StudyToolsProps {
  exams: ExamCountdown[];
  todayStr: string;
  onAddExam: (exam: Omit<ExamCountdown, 'id'>) => void;
  onDeleteExam: (id: string) => void;
}

export const StudyTools: React.FC<StudyToolsProps> = ({
  exams,
  todayStr,
  onAddExam,
  onDeleteExam,
}) => {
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
      aria-labelledby="exam-countdown-heading"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
    >
      <div className="flex items-baseline justify-between gap-2">
        <div>
          <h2 id="exam-countdown-heading" className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Exam countdown
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Keep upcoming tests visible alongside your weekly study logs
          </p>
        </div>
        <CalendarClock className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
      </div>

      <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800" data-testid="exam-countdown-list">
        {sortedExams.length === 0 ? (
          <li className="py-4 text-xs text-slate-500 dark:text-slate-400">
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
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">{exam.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>{exam.subject}</span>
                    <span aria-hidden="true" className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                    <span>{formatDisplayDate(exam.examDate, todayStr)}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      daysLeft >= 0 && daysLeft <= 7
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {countdownText}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteExam(exam.id)}
                    aria-label={`Remove ${exam.title}`}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })
        )}
      </ul>

      <form onSubmit={handleAddExam} noValidate className="mt-4 space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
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
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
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
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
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
              className="min-w-0 flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Add exam countdown"
              className="rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-3 py-2 text-xs font-medium text-[var(--accent-contrast)] whitespace-nowrap cursor-pointer"
            >
              Add
            </button>
          </div>
        </div>
        {examError && (
          <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
            {examError}
          </p>
        )}
      </form>
    </section>
  );
};
