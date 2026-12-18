export type ConfidenceRating = 1 | 2 | 3 | 4 | 5;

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
