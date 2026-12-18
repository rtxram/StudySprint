import type {
  Achievement,
  CoachAdvice,
  CoachPlan,
  CoachReminder,
  ConfidenceBucket,
  ConfidenceRating,
  DailyStudyTotal,
  ExamCountdown,
  SmartAlert,
  StudyFilters,
  StudySession,
  SubjectStats,
  ValidationErrors,
  WeeklyConsistencyStats,
} from '../types/study';

export const PRESET_SUBJECTS = [
  'Maths',
  'Science',
  'English',
  'History',
  'Computer Science',
  'Physics',
  'Chemistry',
  'Biology',
] as const;

/**
 * Returns local calendar date as YYYY-MM-DD.
 */
export function getLocalTodayISO(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Strictly parses a YYYY-MM-DD string and verifies the calendar date actually exists
 * (rejecting e.g. 2026-02-30, 2026-13-01, 2025-02-29).
 */
export function parseISODateStrict(dateStr: string): { year: number; month: number; day: number } | null {
  if (typeof dateStr !== 'string') return null;
  const trimmed = dateStr.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

/**
 * Adds a signed integer number of calendar days to a valid YYYY-MM-DD string.
 */
export function addDaysISO(dateStr: string, deltaDays: number): string {
  const parsed = parseISODateStrict(dateStr);
  if (!parsed) {
    throw new Error(`Invalid ISO date: ${dateStr}`);
  }
  const utc = Date.UTC(parsed.year, parsed.month - 1, parsed.day + deltaDays);
  const next = new Date(utc);
  const y = next.getUTCFullYear();
  const m = String(next.getUTCMonth() + 1).padStart(2, '0');
  const d = String(next.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns (laterDate - earlierDate) in whole calendar days.
 */
export function diffDaysISO(laterDateStr: string, earlierDateStr: string): number {
  const a = parseISODateStrict(laterDateStr);
  const b = parseISODateStrict(earlierDateStr);
  if (!a || !b) {
    throw new Error(`Invalid ISO date comparison: ${laterDateStr}, ${earlierDateStr}`);
  }
  const utcA = Date.UTC(a.year, a.month - 1, a.day);
  const utcB = Date.UTC(b.year, b.month - 1, b.day);
  return Math.round((utcA - utcB) / 86_400_000);
}

export function formatDisplayDate(dateStr: string, todayStr: string = getLocalTodayISO()): string {
  const parsed = parseISODateStrict(dateStr);
  if (!parsed) return dateStr;

  const diff = diffDaysISO(todayStr, dateStr);
  const dateObj = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day));
  const formatted = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: parsed.year !== parseISODateStrict(todayStr)?.year ? 'numeric' : undefined,
    timeZone: 'UTC',
  }).format(dateObj);

  if (diff === 0) return `Today · ${formatted}`;
  if (diff === 1) return `Yesterday · ${formatted}`;
  return formatted;
}

export function formatMinutesReadable(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `${mins} min`;
  if (mins === 0) return `${hrs} ${hrs === 1 ? 'hr' : 'hrs'}`;
  return `${hrs}h ${mins}m`;
}

export function formatHoursDecimal(hours: number): string {
  const rounded = Math.round(hours * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
}

export function formatHoursUnit(hours: number): string {
  const rounded = Math.round(hours * 10) / 10;
  const label = formatHoursDecimal(rounded);
  return `${label} ${rounded === 1 ? 'hour' : 'hours'}`;
}

export interface RawSessionInput {
  date: string;
  subject: string;
  topic?: string;
  minutes: string | number;
  confidence: number;
}

export function validateSessionInput(
  input: RawSessionInput,
  todayStr: string = getLocalTodayISO(),
): { valid: boolean; errors: ValidationErrors; normalized?: Omit<StudySession, 'id' | 'createdAt' | 'updatedAt'> } {
  const errors: ValidationErrors = {};

  const trimmedDate = (input.date ?? '').trim();
  const parsedDate = parseISODateStrict(trimmedDate);
  if (!trimmedDate) {
    errors.date = 'Date is required.';
  } else if (!parsedDate) {
    errors.date = 'Please enter a valid calendar date (YYYY-MM-DD).';
  } else if (trimmedDate < '2000-01-01') {
    errors.date = 'Date must be on or after Jan 1, 2000.';
  } else if (diffDaysISO(trimmedDate, todayStr) > 0) {
    errors.date = 'Study session date cannot be in the future.';
  }

  const trimmedSubject = (input.subject ?? '').trim();
  if (!trimmedSubject) {
    errors.subject = 'Subject is required.';
  } else if (trimmedSubject.length > 50) {
    errors.subject = 'Subject must be 50 characters or fewer.';
  }

  const minutesRaw = typeof input.minutes === 'string' ? input.minutes.trim() : String(input.minutes ?? '');
  const minutesNum = Number(minutesRaw);
  if (!minutesRaw) {
    errors.minutes = 'Minutes studied is required.';
  } else if (!Number.isFinite(minutesNum) || minutesNum <= 0) {
    errors.minutes = 'Enter a positive number of minutes (greater than 0).';
  } else if (!Number.isInteger(minutesNum)) {
    errors.minutes = 'Enter a whole number of minutes.';
  } else if (minutesNum > 1440) {
    errors.minutes = 'Single session cannot exceed 1440 minutes (24 hours).';
  }

  const confNum = Number(input.confidence);
  if (!Number.isInteger(confNum) || confNum < 1 || confNum > 5) {
    errors.confidence = 'Confidence must be rated from 1 to 5.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    normalized: {
      date: trimmedDate,
      subject: trimmedSubject,
      topic: (input.topic ?? '').trim().slice(0, 80),
      minutes: minutesNum,
      confidence: confNum as ConfidenceRating,
    },
  };
}

export function validateGoalInput(rawGoal: string | number): {
  valid: boolean;
  error?: string;
  value?: number;
} {
  const str = typeof rawGoal === 'string' ? rawGoal.trim() : String(rawGoal ?? '');
  if (!str) {
    return { valid: false, error: 'Weekly goal is required.' };
  }
  const num = Number(str);
  if (!Number.isFinite(num) || num <= 0) {
    return { valid: false, error: 'Goal must be greater than 0 hours.' };
  }
  if (num > 168) {
    return { valid: false, error: 'Weekly goal cannot exceed 168 hours.' };
  }
  return { valid: true, value: Math.round(num * 10) / 10 };
}

export function sortSessionsNewestFirst(sessions: StudySession[]): StudySession[] {
  return [...sessions].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    if (a.createdAt !== b.createdAt) {
      return b.createdAt - a.createdAt;
    }
    return b.updatedAt - a.updatedAt;
  });
}

export function filterSessions(sessions: StudySession[], filters: StudyFilters): StudySession[] {
  const searchLower = filters.search.trim().toLowerCase();
  const subjectFilter = filters.subject.trim().toLowerCase();
  const hasStart = parseISODateStrict(filters.startDate) !== null;
  const hasEnd = parseISODateStrict(filters.endDate) !== null;

  return sortSessionsNewestFirst(sessions).filter((session) => {
    if (filters.subject && filters.subject !== 'ALL') {
      if (session.subject.trim().toLowerCase() !== subjectFilter) {
        return false;
      }
    }
    if (hasStart && session.date < filters.startDate) {
      return false;
    }
    if (hasEnd && session.date > filters.endDate) {
      return false;
    }
    if (searchLower) {
      const hay = `${session.subject} ${session.topic}`.toLowerCase();
      if (!hay.includes(searchLower)) {
        return false;
      }
    }
    return true;
  });
}

/**
 * "This week" means the last 7 days, including today and the 6 days before it.
 */
export function getWeekWindow(todayStr: string = getLocalTodayISO()): {
  startDate: string;
  endDate: string;
} {
  return {
    startDate: addDaysISO(todayStr, -6),
    endDate: todayStr,
  };
}

export function isInLast7Days(dateStr: string, todayStr: string = getLocalTodayISO()): boolean {
  if (!parseISODateStrict(dateStr)) return false;
  const { startDate, endDate } = getWeekWindow(todayStr);
  return dateStr >= startDate && dateStr <= endDate;
}

export function getWeeklyTotalMinutes(
  sessions: StudySession[],
  todayStr: string = getLocalTodayISO(),
): number {
  return sessions.reduce((sum, s) => {
    return isInLast7Days(s.date, todayStr) ? sum + s.minutes : sum;
  }, 0);
}

export function getWeeklyProgress(weeklyMinutes: number, weeklyGoalHours: number): {
  weeklyHours: number;
  remainingHours: number;
  percent: number;
  clampedPercent: number;
  goalMet: boolean;
} {
  const weeklyHours = weeklyMinutes / 60;
  const remainingHours = Math.max(0, weeklyGoalHours - weeklyHours);
  const percent = weeklyGoalHours > 0 ? Math.round((weeklyHours / weeklyGoalHours) * 100) : 0;
  const clampedPercent = Math.min(100, Math.max(0, percent));
  const goalMet = weeklyHours >= weeklyGoalHours && weeklyGoalHours > 0;
  return {
    weeklyHours,
    remainingHours,
    percent,
    clampedPercent,
    goalMet,
  };
}

export function computeSubjectStats(
  sessions: StudySession[],
  todayStr: string = getLocalTodayISO(),
): SubjectStats[] {
  const map = new Map<
    string,
    {
      displayName: string;
      totalMinutes: number;
      weeklyMinutes: number;
      sessionCount: number;
      confidenceSum: number;
      lastStudiedDate: string;
    }
  >();

  for (const s of sessions) {
    const key = s.subject.trim().toLowerCase();
    if (!key) continue;

    const existing = map.get(key);
    const inWeek = isInLast7Days(s.date, todayStr);

    if (!existing) {
      map.set(key, {
        displayName: s.subject.trim(),
        totalMinutes: s.minutes,
        weeklyMinutes: inWeek ? s.minutes : 0,
        sessionCount: 1,
        confidenceSum: s.confidence,
        lastStudiedDate: s.date,
      });
    } else {
      existing.totalMinutes += s.minutes;
      if (inWeek) existing.weeklyMinutes += s.minutes;
      existing.sessionCount += 1;
      existing.confidenceSum += s.confidence;
      if (s.date > existing.lastStudiedDate) {
        existing.lastStudiedDate = s.date;
        existing.displayName = s.subject.trim();
      }
    }
  }

  const results: SubjectStats[] = [];
  for (const entry of map.values()) {
    results.push({
      subject: entry.displayName,
      totalMinutes: entry.totalMinutes,
      weeklyMinutes: entry.weeklyMinutes,
      sessionCount: entry.sessionCount,
      avgConfidence: entry.confidenceSum / entry.sessionCount,
      lastStudiedDate: entry.lastStudiedDate,
      daysSinceLastStudied: Math.max(0, diffDaysISO(todayStr, entry.lastStudiedDate)),
    });
  }

  return results.sort((a, b) => {
    if (b.weeklyMinutes !== a.weeklyMinutes) return b.weeklyMinutes - a.weeklyMinutes;
    return b.totalMinutes - a.totalMinutes;
  });
}

export function getWeakestSubject(subjectStats: SubjectStats[]): SubjectStats | null {
  if (subjectStats.length === 0) return null;
  return [...subjectStats].sort((a, b) => {
    if (Math.abs(a.avgConfidence - b.avgConfidence) > 0.001) {
      return a.avgConfidence - b.avgConfidence;
    }
    if (a.weeklyMinutes !== b.weeklyMinutes) {
      return a.weeklyMinutes - b.weeklyMinutes;
    }
    return b.daysSinceLastStudied - a.daysSinceLastStudied;
  })[0];
}

export function computeDailyTotals(
  sessions: StudySession[],
  todayStr: string = getLocalTodayISO(),
): DailyStudyTotal[] {
  const totalsByDate = new Map<string, number>();
  for (const s of sessions) {
    totalsByDate.set(s.date, (totalsByDate.get(s.date) ?? 0) + s.minutes);
  }

  const days: DailyStudyTotal[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const date = addDaysISO(todayStr, offset);
    const parsed = parseISODateStrict(date)!;
    const label = new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day)));
    days.push({
      date,
      label: offset === 0 ? 'Today' : label,
      minutes: totalsByDate.get(date) ?? 0,
    });
  }
  return days;
}

export function computeStudyStreak(
  sessions: StudySession[],
  todayStr: string = getLocalTodayISO(),
): number {
  if (sessions.length === 0) return 0;
  const studiedDates = new Set(sessions.map((s) => s.date));

  let cursor = todayStr;
  if (!studiedDates.has(cursor)) {
    const yesterday = addDaysISO(todayStr, -1);
    if (!studiedDates.has(yesterday)) {
      return 0;
    }
    cursor = yesterday;
  }

  let streak = 0;
  while (studiedDates.has(cursor)) {
    streak += 1;
    cursor = addDaysISO(cursor, -1);
  }
  return streak;
}

export function generateSmartAlerts(
  sessions: StudySession[],
  weeklyGoalHours: number,
  todayStr: string = getLocalTodayISO(),
): SmartAlert[] {
  const alerts: SmartAlert[] = [];
  const subjectStats = computeSubjectStats(sessions, todayStr);
  const weeklyMinutes = getWeeklyTotalMinutes(sessions, todayStr);
  const progress = getWeeklyProgress(weeklyMinutes, weeklyGoalHours);

  // 1. Inactivity alerts (date-based: >= 3 days since last session)
  const inactiveSubjects = subjectStats
    .filter((stat) => stat.daysSinceLastStudied >= 3)
    .sort((a, b) => b.daysSinceLastStudied - a.daysSinceLastStudied);

  for (const stat of inactiveSubjects) {
    const dayWord = stat.daysSinceLastStudied === 1 ? 'day' : 'days';
    alerts.push({
      id: `inactive-${stat.subject.toLowerCase()}`,
      kind: 'inactivity',
      severity: 'warning',
      message: `You haven’t studied ${stat.subject} for ${stat.daysSinceLastStudied} ${dayWord}. Time to revise it!`,
      detail: `Last session on ${formatDisplayDate(stat.lastStudiedDate, todayStr)} · Avg confidence ${stat.avgConfidence.toFixed(1)}/5`,
    });
  }

  // 2. Weekly goal target alert
  if (progress.remainingHours > 0.04) {
    const remainingFormatted = formatHoursUnit(progress.remainingHours);
    const dailyPaceMins = Math.max(15, Math.round((progress.remainingHours * 60) / 7));
    alerts.push({
      id: 'weekly-target-gap',
      kind: 'target',
      severity: 'info',
      message: `You’re ${remainingFormatted} short of this week’s target.`,
      detail: `Logged ${formatHoursDecimal(progress.weeklyHours)} of ${formatHoursDecimal(weeklyGoalHours)} hrs in the last 7 days (~${formatMinutesReadable(dailyPaceMins)}/day pace).`,
    });
  } else if (weeklyGoalHours > 0) {
    alerts.push({
      id: 'weekly-target-met',
      kind: 'target',
      severity: 'success',
      message: `Weekly goal reached! You studied ${formatHoursUnit(progress.weeklyHours)} in the last 7 days.`,
      detail: `Target: ${formatHoursUnit(weeklyGoalHours)} (${progress.percent}% complete).`,
    });
  }

  // 3. Lowest confidence revision nudge (when not already flagged or helpful extra)
  const weakest = getWeakestSubject(subjectStats);
  if (weakest && weakest.avgConfidence <= 3.0) {
    alerts.push({
      id: `confidence-${weakest.subject.toLowerCase()}`,
      kind: 'confidence',
      severity: weakest.avgConfidence <= 2.2 ? 'warning' : 'info',
      message: `${weakest.subject} has your lowest confidence (${weakest.avgConfidence.toFixed(1)}/5). Schedule a short revision block.`,
      detail: `Across ${weakest.sessionCount} ${weakest.sessionCount === 1 ? 'session' : 'sessions'} (${formatMinutesReadable(weakest.totalMinutes)} total).`,
    });
  }

  if (sessions.length === 0) {
    alerts.unshift({
      id: 'empty-start',
      kind: 'inactivity',
      severity: 'info',
      message: 'No study sessions logged yet. Log your first session to unlock subject insights.',
      detail: 'Your progress, weakest-subject detection, and revision reminders update live.',
    });
  }

  return alerts;
}

export function getTodayMinutes(
  sessions: StudySession[],
  todayStr: string = getLocalTodayISO(),
): number {
  return sessions.reduce((sum, s) => (s.date === todayStr ? sum + s.minutes : sum), 0);
}

export function getTodaySessionCount(
  sessions: StudySession[],
  todayStr: string = getLocalTodayISO(),
): number {
  return sessions.reduce((count, s) => (s.date === todayStr ? count + 1 : count), 0);
}

export function getOverallConfidence(sessions: StudySession[]): number | null {
  if (sessions.length === 0) return null;
  const total = sessions.reduce((sum, s) => sum + s.confidence, 0);
  return total / sessions.length;
}

export function computeLongestSession(sessions: StudySession[]): StudySession | null {
  if (sessions.length === 0) return null;
  return [...sessions].sort((a, b) => {
    if (b.minutes !== a.minutes) return b.minutes - a.minutes;
    return b.date.localeCompare(a.date);
  })[0];
}

export function computeBestStreak(sessions: StudySession[]): number {
  if (sessions.length === 0) return 0;
  const uniqueDates = Array.from(
    new Set(sessions.map((s) => s.date).filter((d) => parseISODateStrict(d) !== null)),
  ).sort((a, b) => a.localeCompare(b));

  if (uniqueDates.length === 0) return 0;
  let best = 1;
  let current = 1;

  for (let i = 1; i < uniqueDates.length; i++) {
    if (diffDaysISO(uniqueDates[i], uniqueDates[i - 1]) === 1) {
      current += 1;
      if (current > best) best = current;
    } else {
      current = 1;
    }
  }
  return best;
}

export function computeAchievements(
  sessions: StudySession[],
  weeklyGoalHours: number,
  todayStr: string = getLocalTodayISO(),
): Achievement[] {
  const totalSessions = sessions.length;
  const bestStreak = computeBestStreak(sessions);
  const longestSession = computeLongestSession(sessions);
  const longestMinutes = longestSession?.minutes ?? 0;
  const weeklyMinutes = getWeeklyTotalMinutes(sessions, todayStr);
  const progress = getWeeklyProgress(weeklyMinutes, weeklyGoalHours);
  const subjectStats = computeSubjectStats(sessions, todayStr);
  const subjectCount = subjectStats.length;
  const totalMinutesAllTime = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const overallConf = getOverallConfidence(sessions) ?? 0;

  return [
    {
      id: 'first-session',
      title: 'First Step',
      description: 'Log your very first study session.',
      unlocked: totalSessions >= 1,
      progressText: `${Math.min(1, totalSessions)} / 1 session`,
      progressPercent: totalSessions >= 1 ? 100 : 0,
      category: 'consistency',
    },
    {
      id: 'streak-3-days',
      title: '3-Day Streak',
      description: 'Study on 3 consecutive calendar days.',
      unlocked: bestStreak >= 3,
      progressText: `${Math.min(3, bestStreak)} / 3 days`,
      progressPercent: Math.min(100, Math.round((bestStreak / 3) * 100)),
      category: 'streak',
    },
    {
      id: 'streak-7-days',
      title: '7-Day Streak',
      description: 'Maintain a full week of daily study.',
      unlocked: bestStreak >= 7,
      progressText: `${Math.min(7, bestStreak)} / 7 days`,
      progressPercent: Math.min(100, Math.round((bestStreak / 7) * 100)),
      category: 'streak',
    },
    {
      id: 'longest-60',
      title: 'Deep Focus (60m)',
      description: 'Complete a single study session of 60 minutes or longer.',
      unlocked: longestMinutes >= 60,
      progressText:
        longestSession !== null
          ? `Best: ${longestMinutes} min (${longestSession.subject})`
          : '0 / 60 min',
      progressPercent: Math.min(100, Math.round((longestMinutes / 60) * 100)),
      category: 'focus',
    },
    {
      id: 'longest-90',
      title: 'Marathon Session (90m)',
      description: 'Sustain a 90-minute single study block.',
      unlocked: longestMinutes >= 90,
      progressText: `${Math.min(90, longestMinutes)} / 90 min`,
      progressPercent: Math.min(100, Math.round((longestMinutes / 90) * 100)),
      category: 'focus',
    },
    {
      id: 'weekly-goal-crusher',
      title: 'Weekly Goal Achieved',
      description: 'Hit 100% of your weekly study-hours target.',
      unlocked: progress.goalMet,
      progressText: `${progress.clampedPercent}% of goal`,
      progressPercent: progress.clampedPercent,
      category: 'consistency',
    },
    {
      id: 'balanced-subjects',
      title: 'Well-Rounded',
      description: 'Log study sessions across at least 4 different subjects.',
      unlocked: subjectCount >= 4,
      progressText: `${Math.min(4, subjectCount)} / 4 subjects`,
      progressPercent: Math.min(100, Math.round((subjectCount / 4) * 100)),
      category: 'mastery',
    },
    {
      id: 'ten-hours-total',
      title: '10-Hour Milestone',
      description: 'Accumulate 10 total hours of logged study.',
      unlocked: totalMinutesAllTime >= 600,
      progressText: `${formatHoursDecimal(totalMinutesAllTime / 60)} / 10 hrs`,
      progressPercent: Math.min(100, Math.round((totalMinutesAllTime / 600) * 100)),
      category: 'mastery',
    },
    {
      id: 'confident-learner',
      title: 'Confidence Builder',
      description: 'Reach 4.0/5 overall confidence across 3+ sessions.',
      unlocked: totalSessions >= 3 && overallConf >= 4.0,
      progressText:
        totalSessions >= 3
          ? `${overallConf.toFixed(1)} / 4.0 avg`
          : `${totalSessions} / 3 sessions`,
      progressPercent:
        totalSessions === 0
          ? 0
          : totalSessions < 3
            ? Math.round((totalSessions / 3) * 50)
            : Math.min(100, Math.round((overallConf / 4.0) * 100)),
      category: 'mastery',
    },
  ];
}

export function computeConfidenceDistribution(sessions: StudySession[]): ConfidenceBucket[] {
  const ratings: ConfidenceRating[] = [5, 4, 3, 2, 1];
  const totalSessions = sessions.length;

  return ratings.map((rating) => {
    const matching = sessions.filter((s) => s.confidence === rating);
    const count = matching.length;
    const totalMinutes = matching.reduce((sum, s) => sum + s.minutes, 0);
    const sharePercent = totalSessions > 0 ? Math.round((count / totalSessions) * 100) : 0;
    return {
      rating,
      count,
      totalMinutes,
      sharePercent,
    };
  });
}

export function computeWeeklyConsistency(
  sessions: StudySession[],
  todayStr: string = getLocalTodayISO(),
): WeeklyConsistencyStats {
  const weeklyDates = new Set<string>();
  let weeklyMinutes = 0;

  for (const s of sessions) {
    if (isInLast7Days(s.date, todayStr)) {
      weeklyDates.add(s.date);
      weeklyMinutes += s.minutes;
    }
  }

  const activeDays = weeklyDates.size;
  return {
    activeDays,
    totalDays: 7,
    consistencyPercent: Math.round((activeDays / 7) * 100),
    averageMinutesPerActiveDay: activeDays > 0 ? Math.round(weeklyMinutes / activeDays) : 0,
  };
}

/**
 * Generates personalized Study Coach recommendations and reminders
 * from session history, confidence scores, goal progress, and exam dates.
 */
export function generateCoachPlan(
  sessions: StudySession[],
  exams: ExamCountdown[],
  weeklyGoalHours: number,
  todayStr: string = getLocalTodayISO(),
): CoachPlan {
  const advices: CoachAdvice[] = [];
  const reminders: CoachReminder[] = [];

  const todayMinutes = getTodayMinutes(sessions, todayStr);
  const weeklyMinutes = getWeeklyTotalMinutes(sessions, todayStr);
  const progress = getWeeklyProgress(weeklyMinutes, weeklyGoalHours);
  const subjectStats = computeSubjectStats(sessions, todayStr);
  const weakest = getWeakestSubject(subjectStats);
  const streak = computeStudyStreak(sessions, todayStr);

  // Empty state onboarding
  if (sessions.length === 0) {
    return {
      readinessLabel: 'Ready to start',
      summary: 'Log your first study session or start a focus timer to unlock personalized study guidance.',
      advices: [
        {
          id: 'coach-start',
          priority: 'high',
          category: 'Getting started',
          title: 'Build your baseline today',
          message: 'Start with a focused 25-minute block on your top priority subject and rate your confidence.',
          rationale: 'No study sessions recorded yet.',
          cta: { label: 'Start 25m Focus', type: 'open-focus', minutes: 25 },
        },
      ],
      reminders: [
        {
          id: 'rem-first-log',
          title: 'Log your first session (at least 15–25 min)',
          dueLabel: 'Today',
          urgency: 'urgent',
          cta: { label: 'Log session', type: 'log-subject' },
        },
      ],
    };
  }

  // Today's momentum check
  if (todayMinutes === 0) {
    const suggestedSubject = weakest?.subject;
    advices.push({
      id: 'coach-today-zero',
      priority: 'high',
      category: 'Daily momentum',
      title: 'No study logged today yet',
      message: suggestedSubject
        ? `Protect your ${streak > 0 ? `${streak}-day ` : ''}streak with a short 25-minute ${suggestedSubject} session today.`
        : 'Complete one focused 25-minute block today to keep your momentum going.',
      rationale: 'No study time logged yet today.',
      cta: suggestedSubject
        ? { label: `Log ${suggestedSubject}`, type: 'log-subject', subject: suggestedSubject, minutes: 25 }
        : { label: 'Start 25m Focus', type: 'open-focus', minutes: 25 },
    });
    reminders.push({
      id: 'rem-today-block',
      title: suggestedSubject ? `Study ${suggestedSubject} for 25 min today` : 'Complete 25 min study block today',
      dueLabel: 'Today',
      urgency: 'urgent',
      cta: { label: 'Start focus', type: 'open-focus', minutes: 25 },
    });
  } else {
    reminders.push({
      id: 'rem-today-done',
      title: `Daily study logged (${formatMinutesReadable(todayMinutes)} today)`,
      dueLabel: 'Completed today',
      urgency: 'done',
    });
  }

  // Neglected subjects (>= 3 days inactive)
  const inactiveSubjects = subjectStats
    .filter((s) => s.daysSinceLastStudied >= 3)
    .sort((a, b) => b.daysSinceLastStudied - a.daysSinceLastStudied);

  for (const stat of inactiveSubjects.slice(0, 2)) {
    advices.push({
      id: `coach-inactive-${stat.subject.toLowerCase()}`,
      priority: 'high',
      category: 'Revision reminder',
      title: `Revisit ${stat.subject} (${stat.daysSinceLastStudied} days inactive)`,
      message: `You haven’t reviewed ${stat.subject} since ${formatDisplayDate(stat.lastStudiedDate, todayStr)}. A quick 30-minute recall session prevents forgetting.`,
      rationale: `${stat.daysSinceLastStudied} days since your last ${stat.subject} session.`,
      cta: { label: `Log ${stat.subject}`, type: 'log-subject', subject: stat.subject, minutes: 30 },
    });
    reminders.push({
      id: `rem-revise-${stat.subject.toLowerCase()}`,
      title: `Revise ${stat.subject} (${stat.daysSinceLastStudied}d gap)`,
      dueLabel: 'Overdue · 3+ days',
      urgency: 'urgent',
      cta: { label: `Log ${stat.subject}`, type: 'log-subject', subject: stat.subject, minutes: 30 },
    });
  }

  // Weakest subject confidence intervention
  if (weakest && weakest.avgConfidence <= 3.0) {
    advices.push({
      id: `coach-weakest-${weakest.subject.toLowerCase()}`,
      priority: weakest.avgConfidence <= 2.2 ? 'high' : 'medium',
      category: 'Weakest subject',
      title: `Strengthen ${weakest.subject} (${weakest.avgConfidence.toFixed(1)}/5 confidence)`,
      message: `${weakest.subject} currently has your lowest confidence score. Break it into a 30–45 minute practice session focused on problem areas.`,
      rationale: `Lowest average confidence (${weakest.avgConfidence.toFixed(1)}/5 across ${weakest.sessionCount} ${weakest.sessionCount === 1 ? 'session' : 'sessions'}).`,
      cta: { label: `Practice ${weakest.subject}`, type: 'log-subject', subject: weakest.subject, minutes: 45 },
    });
  }

  // Upcoming exam proximity check (within 14 days)
  const upcomingExams = exams
    .map((exam) => ({ ...exam, daysLeft: diffDaysISO(exam.examDate, todayStr) }))
    .filter((exam) => exam.daysLeft >= 0 && exam.daysLeft <= 14)
    .sort((a, b) => a.daysLeft - b.daysLeft);

  if (upcomingExams.length > 0) {
    const nextExam = upcomingExams[0];
    const matchingStat = subjectStats.find(
      (s) => s.subject.trim().toLowerCase() === nextExam.subject.trim().toLowerCase(),
    );
    const weeklyMinsForExam = matchingStat?.weeklyMinutes ?? 0;
    const dueText =
      nextExam.daysLeft === 0
        ? 'Today'
        : nextExam.daysLeft === 1
          ? 'Tomorrow'
          : `In ${nextExam.daysLeft} days`;

    advices.push({
      id: `coach-exam-${nextExam.id}`,
      priority: nextExam.daysLeft <= 7 && weeklyMinsForExam < 120 ? 'high' : 'medium',
      category: 'Exam preparation',
      title: `${nextExam.title} is ${dueText.toLowerCase()}`,
      message:
        weeklyMinsForExam < 120
          ? `You logged ${formatMinutesReadable(weeklyMinsForExam)} for ${nextExam.subject} in the last 7 days. Schedule a focused 45-minute mock test or revision block.`
          : `Solid prep: ${formatMinutesReadable(weeklyMinsForExam)} logged for ${nextExam.subject} this week. Keep doing light daily recall.`,
      rationale: `Upcoming exam in ${nextExam.subject} (${dueText.toLowerCase()}).`,
      cta: { label: `Log ${nextExam.subject}`, type: 'log-subject', subject: nextExam.subject, minutes: 45 },
    });
    reminders.push({
      id: `rem-exam-${nextExam.id}`,
      title: `${nextExam.title} (${nextExam.subject})`,
      dueLabel: dueText,
      urgency: nextExam.daysLeft <= 7 ? 'urgent' : 'normal',
      cta: { label: `Log ${nextExam.subject}`, type: 'log-subject', subject: nextExam.subject, minutes: 45 },
    });
  }

  // Weekly target pacing
  if (progress.remainingHours > 0.04) {
    const remainingMins = Math.round(progress.remainingHours * 60);
    const recommendedBlock = Math.min(60, Math.max(25, Math.round(remainingMins / 7 / 5) * 5));
    advices.push({
      id: 'coach-weekly-pace',
      priority: 'medium',
      category: 'Weekly pacing',
      title: `${formatHoursUnit(progress.remainingHours)} left to hit weekly target`,
      message: `At ${recommendedBlock} minutes per day you will close your ${formatHoursDecimal(weeklyGoalHours)}-hour target cleanly without cramming.`,
      rationale: `${formatHoursDecimal(progress.weeklyHours)} of ${formatHoursDecimal(weeklyGoalHours)} hrs completed (${progress.percent}%).`,
      cta: { label: `Start ${recommendedBlock}m Focus`, type: 'open-focus', minutes: recommendedBlock },
    });
    reminders.push({
      id: 'rem-weekly-pace',
      title: `Aim for ~${recommendedBlock} min/day to close ${formatHoursUnit(progress.remainingHours)} gap`,
      dueLabel: 'This week',
      urgency: 'normal',
      cta: { label: 'Open Focus', type: 'open-focus', minutes: recommendedBlock },
    });
  } else {
    advices.push({
      id: 'coach-goal-met',
      priority: 'positive',
      category: 'Weekly pacing',
      title: 'Weekly target achieved',
      message: `You reached ${progress.percent}% of your weekly target (${formatHoursUnit(progress.weeklyHours)}). Use light review sessions to raise weaker subjects.`,
      rationale: 'Weekly study target reached for the last 7 days.',
      cta: { label: 'Adjust Weekly Goal', type: 'open-dashboard-goal' },
    });
  }

  const highCount = advices.filter((a) => a.priority === 'high').length;
  const readinessLabel =
    highCount === 0 ? 'On track' : highCount === 1 ? '1 priority action' : `${highCount} priority actions`;

  const summary =
    progress.goalMet && inactiveSubjects.length === 0
      ? 'Your study schedule is balanced and on target. Focus on maintaining confidence and consistency.'
      : `Based on your last 7 days (${formatHoursDecimal(progress.weeklyHours)} of ${formatHoursDecimal(weeklyGoalHours)} hrs) and ${subjectStats.length} active subjects.`;

  return {
    readinessLabel,
    summary,
    advices,
    reminders,
  };
}
