import React, { useEffect, useState } from 'react';
import { Calendar, Check } from 'lucide-react';
import type { ConfidenceRating, ValidationErrors } from '../types/study';
import {
  PRESET_SUBJECTS,
  addDaysISO,
  getLocalTodayISO,
  parseISODateStrict,
  validateSessionInput,
} from '../utils/studyLogic';

export interface SessionFormValues {
  date: string;
  subject: string;
  topic: string;
  minutes: string;
  confidence: ConfidenceRating;
}

interface SessionFormProps {
  mode: 'create' | 'edit';
  initialValues?: SessionFormValues;
  prefillSignal?: { subject?: string; topic?: string; minutes?: number; nonce: number };
  availableSubjects: string[];
  todayStr?: string;
  onSubmit: (values: {
    date: string;
    subject: string;
    topic: string;
    minutes: number;
    confidence: ConfidenceRating;
  }) => void;
  onCancel?: () => void;
  subjectInputRef?: React.RefObject<HTMLInputElement | null>;
}

const CONFIDENCE_LABELS: Record<ConfidenceRating, string> = {
  1: 'Struggling',
  2: 'Needs work',
  3: 'Okay',
  4: 'Good',
  5: 'Strong',
};

export const SessionForm: React.FC<SessionFormProps> = ({
  mode,
  initialValues,
  prefillSignal,
  availableSubjects,
  todayStr = getLocalTodayISO(),
  onSubmit,
  onCancel,
  subjectInputRef,
}) => {
  const [date, setDate] = useState<string>(initialValues?.date ?? todayStr);
  const [subject, setSubject] = useState<string>(initialValues?.subject ?? '');
  const [topic, setTopic] = useState<string>(initialValues?.topic ?? '');
  const [minutes, setMinutes] = useState<string>(initialValues?.minutes ?? '');
  const [confidence, setConfidence] = useState<ConfidenceRating>(initialValues?.confidence ?? 3);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (initialValues && mode === 'edit') {
      setDate(initialValues.date);
      setSubject(initialValues.subject);
      setTopic(initialValues.topic);
      setMinutes(initialValues.minutes);
      setConfidence(initialValues.confidence);
      setErrors({});
    }
  }, [initialValues, mode]);

  useEffect(() => {
    if (!prefillSignal || mode !== 'create') return;
    if (prefillSignal.subject !== undefined) {
      setSubject(prefillSignal.subject);
      setErrors((prev) => ({ ...prev, subject: undefined }));
    }
    if (prefillSignal.topic !== undefined) {
      setTopic(prefillSignal.topic);
    }
    if (prefillSignal.minutes !== undefined) {
      setMinutes(String(prefillSignal.minutes));
      setErrors((prev) => ({ ...prev, minutes: undefined }));
    }
  }, [prefillSignal, mode]);

  const mergedSubjects = Array.from(
    new Set([...PRESET_SUBJECTS, ...availableSubjects]),
  ).slice(0, 8);

  const idPrefix = mode === 'edit' ? 'edit-session' : 'add-session';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateSessionInput(
      { date, subject, topic, minutes, confidence },
      todayStr,
    );

    if (!result.valid || !result.normalized) {
      setErrors(result.errors);
      return;
    }

    onSubmit(result.normalized);
    setErrors({});

    if (mode === 'create') {
      setSubject('');
      setTopic('');
      setMinutes('');
      setConfidence(3);
      setDate(todayStr);
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 2500);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Date field */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-date`}
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Date <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  setDate(todayStr);
                  setErrors((prev) => ({ ...prev, date: undefined }));
                }}
                className="font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
              >
                Today
              </button>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
              <button
                type="button"
                onClick={() => {
                  setDate(addDaysISO(todayStr, -1));
                  setErrors((prev) => ({ ...prev, date: undefined }));
                }}
                className="font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:underline cursor-pointer"
              >
                Yesterday
              </button>
            </div>
          </div>

          <div className="relative mt-1.5 flex items-center">
            <input
              id={`${idPrefix}-date`}
              type="text"
              inputMode="numeric"
              placeholder="YYYY-MM-DD"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
              }}
              aria-invalid={errors.date ? 'true' : 'false'}
              aria-describedby={errors.date ? `${idPrefix}-date-error` : undefined}
              className={`w-full rounded-lg border bg-white dark:bg-slate-800 py-2.5 pl-3 pr-10 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 ${
                errors.date
                  ? 'border-red-500 focus:border-red-600 focus:ring-red-600/20'
                  : 'border-slate-300 dark:border-slate-700 focus:border-[var(--accent)] focus:ring-[var(--accent-soft)]'
              }`}
            />
            <div className="absolute right-2 flex items-center">
              <label
                htmlFor={`${idPrefix}-date-picker`}
                className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-800 dark:hover:text-slate-100"
                title="Open calendar picker"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">Open calendar date picker</span>
                <input
                  id={`${idPrefix}-date-picker`}
                  type="date"
                  max={todayStr}
                  value={parseISODateStrict(date) ? date : todayStr}
                  onChange={(e) => {
                    if (e.target.value) {
                      setDate(e.target.value);
                      setErrors((prev) => ({ ...prev, date: undefined }));
                    }
                  }}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </label>
            </div>
          </div>

          {errors.date && (
            <p id={`${idPrefix}-date-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.date}
            </p>
          )}
        </div>

        {/* Minutes studied field */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`${idPrefix}-minutes`}
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Minutes studied <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <div className="flex items-center gap-1.5 text-xs">
              {[25, 45, 60].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setMinutes(String(preset));
                    setErrors((prev) => ({ ...prev, minutes: undefined }));
                  }}
                  className="rounded px-1.5 py-0.5 font-mono font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                >
                  {preset}m
                </button>
              ))}
            </div>
          </div>

          <input
            id={`${idPrefix}-minutes`}
            type="text"
            inputMode="numeric"
            placeholder="e.g. 45"
            value={minutes}
            onChange={(e) => {
              setMinutes(e.target.value);
              if (errors.minutes) setErrors((prev) => ({ ...prev, minutes: undefined }));
            }}
            aria-invalid={errors.minutes ? 'true' : 'false'}
            aria-describedby={errors.minutes ? `${idPrefix}-minutes-error` : undefined}
            className={`mt-1.5 w-full rounded-lg border bg-white dark:bg-slate-800 px-3 py-2.5 font-mono text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 ${
              errors.minutes
                ? 'border-red-500 focus:border-red-600 focus:ring-red-600/20'
                : 'border-slate-300 dark:border-slate-700 focus:border-[var(--accent)] focus:ring-[var(--accent-soft)]'
            }`}
          />

          {errors.minutes && (
            <p id={`${idPrefix}-minutes-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              {errors.minutes}
            </p>
          )}
        </div>
      </div>

      {/* Subject field */}
      <div>
        <label
          htmlFor={`${idPrefix}-subject`}
          className="block text-sm font-medium text-slate-800 dark:text-slate-200"
        >
          Subject <span className="text-red-600 dark:text-red-400">*</span>
        </label>
        <input
          ref={subjectInputRef}
          id={`${idPrefix}-subject`}
          type="text"
          placeholder="e.g. Maths, Science, English"
          value={subject}
          onChange={(e) => {
            setSubject(e.target.value);
            if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
          }}
          aria-invalid={errors.subject ? 'true' : 'false'}
          aria-describedby={errors.subject ? `${idPrefix}-subject-error` : undefined}
          className={`mt-1.5 w-full rounded-lg border bg-white dark:bg-slate-800 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 ${
            errors.subject
              ? 'border-red-500 focus:border-red-600 focus:ring-red-600/20'
              : 'border-slate-300 dark:border-slate-700 focus:border-[var(--accent)] focus:ring-[var(--accent-soft)]'
          }`}
        />
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Quick subject options">
          {mergedSubjects.map((item) => {
            const active = subject.trim().toLowerCase() === item.toLowerCase();
            return (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setSubject(item);
                  setErrors((prev) => ({ ...prev, subject: undefined }));
                }}
                aria-pressed={active}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
        {errors.subject && (
          <p id={`${idPrefix}-subject-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
            {errors.subject}
          </p>
        )}
      </div>

      {/* Topic (optional) */}
      <div>
        <label
          htmlFor={`${idPrefix}-topic`}
          className="block text-sm font-medium text-slate-800 dark:text-slate-200"
        >
          Topic <span className="text-xs font-normal text-slate-500 dark:text-slate-400">(optional)</span>
        </label>
        <input
          id={`${idPrefix}-topic`}
          type="text"
          placeholder="e.g. Algebra, Cell Biology, Essay Outline"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]"
        />
      </div>

      {/* Confidence rating (1-5) */}
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <span id={`${idPrefix}-confidence-label`} className="block text-sm font-medium text-slate-800 dark:text-slate-200">
            Confidence (1 to 5) <span className="text-red-600 dark:text-red-400">*</span>
          </span>
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {confidence} / 5 · {CONFIDENCE_LABELS[confidence]}
          </span>
        </div>

        <div
          role="group"
          aria-labelledby={`${idPrefix}-confidence-label`}
          className="mt-1.5 grid grid-cols-5 gap-2"
        >
          {([1, 2, 3, 4, 5] as ConfidenceRating[]).map((level) => {
            const selected = confidence === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => {
                  setConfidence(level);
                  if (errors.confidence) setErrors((prev) => ({ ...prev, confidence: undefined }));
                }}
                aria-pressed={selected}
                aria-label={`Confidence ${level}: ${CONFIDENCE_LABELS[level]}`}
                className={`flex flex-col items-center justify-center rounded-lg border py-2.5 text-center transition-colors min-h-[44px] cursor-pointer ${
                  selected
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                <span className="font-mono text-sm font-semibold tabular-nums">{level}</span>
                <span
                  className={`hidden sm:block text-[10px] leading-tight mt-0.5 ${
                    selected ? 'opacity-90' : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {CONFIDENCE_LABELS[level]}
                </span>
              </button>
            );
          })}
        </div>
        {errors.confidence && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
            {errors.confidence}
          </p>
        )}
      </div>

      {/* Submit Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="min-h-[20px]">
          {justSaved && (
            <p role="status" className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Session added to history</span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors min-h-[44px] cursor-pointer"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] transition-colors min-h-[44px] cursor-pointer"
          >
            {mode === 'edit' ? 'Save Changes' : 'Add Study Session'}
          </button>
        </div>
      </div>
    </form>
  );
};
