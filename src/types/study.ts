export type ConfidenceRating = 1 | 2 | 3 | 4 | 5;

export type AppTab = 'dashboard' | 'analytics' | 'focus' | 'coach';

export interface StudySession {
  id: string;
  date: string; // YYYY-MM-DD local calendar date
  subject: string;
  topic: string;
  minutes: number;
  confidence: ConfidenceRating;
  createdAt: number;
  updatedAt: number;
}

export interface ExamCountdown {
  id: string;
  title: string;
  subject: string;
  examDate: string; // YYYY-MM-DD
}

export interface StudyFilters {
  search: string;
  subject: string; // 'ALL' or subject name
  startDate: string; // YYYY-MM-DD or ''
  endDate: string; // YYYY-MM-DD or ''
}

export interface SubjectStats {
  subject: string;
  totalMinutes: number;
  weeklyMinutes: number;
  sessionCount: number;
  avgConfidence: number;
  lastStudiedDate: string;
  daysSinceLastStudied: number;
}

export interface DailyStudyTotal {
  date: string;
  label: string;
  minutes: number;
}

export type AlertSeverity = 'warning' | 'info' | 'success';

export interface SmartAlert {
  id: string;
  kind: 'inactivity' | 'target' | 'confidence' | 'streak';
  severity: AlertSeverity;
  message: string;
  detail?: string;
}

export interface ValidationErrors {
  date?: string;
  subject?: string;
  minutes?: string;
  confidence?: string;
}

export interface StudyAppData {
  version: number;
  weeklyGoalHours: number;
  sessions: StudySession[];
  exams: ExamCountdown[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressText: string;
  progressPercent: number;
  category: 'streak' | 'focus' | 'consistency' | 'mastery';
}

export interface CoachAction {
  label: string;
  type: 'log-subject' | 'open-focus' | 'open-dashboard-goal';
  subject?: string;
  minutes?: number;
}

export interface CoachAdvice {
  id: string;
  priority: 'high' | 'medium' | 'positive';
  category: string;
  title: string;
  message: string;
  rationale: string;
  cta: CoachAction;
}

export interface CoachReminder {
  id: string;
  title: string;
  dueLabel: string;
  urgency: 'urgent' | 'normal' | 'done';
  cta?: CoachAction;
}

export interface CoachPlan {
  readinessLabel: string;
  summary: string;
  advices: CoachAdvice[];
  reminders: CoachReminder[];
}

export interface ThemePreferences {
  darkMode: boolean;
  accentHex: string;
}

export interface ConfidenceBucket {
  rating: ConfidenceRating;
  count: number;
  totalMinutes: number;
  sharePercent: number;
}

export interface WeeklyConsistencyStats {
  activeDays: number;
  totalDays: 7;
  consistencyPercent: number;
  averageMinutesPerActiveDay: number;
}

