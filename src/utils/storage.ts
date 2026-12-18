import type { ExamCountdown, StudyAppData, StudySession } from '../types/study';
import { addDaysISO, getLocalTodayISO } from './studyLogic';

export const STORAGE_KEY = 'studysprint_data_v1';

export function createSeedData(todayStr: string = getLocalTodayISO()): StudyAppData {
  const now = Date.now();
  const sessions: StudySession[] = [
    {
      id: 'seed-english-1',
      date: todayStr,
      subject: 'English',
      topic: 'Essay Outline',
      minutes: 60,
      confidence: 4,
      createdAt: now - 1000,
      updatedAt: now - 1000,
    },
    {
      id: 'seed-maths-1',
      date: addDaysISO(todayStr, -1),
      subject: 'Maths',
      topic: 'Algebra',
      minutes: 45,
      confidence: 3,
      createdAt: now - 2000,
      updatedAt: now - 2000,
    },
    {
      id: 'seed-history-1',
      date: addDaysISO(todayStr, -2),
      subject: 'History',
      topic: 'Industrial Revolution',
      minutes: 30,
      confidence: 2,
      createdAt: now - 3000,
      updatedAt: now - 3000,
    },
    {
      id: 'seed-science-1',
      date: addDaysISO(todayStr, -3),
      subject: 'Science',
      topic: 'Cell Biology',
      minutes: 45,
      confidence: 3,
      createdAt: now - 4000,
      updatedAt: now - 4000,
    },
  ];

  const exams: ExamCountdown[] = [
    {
      id: 'seed-exam-science',
      title: 'Science Unit Test',
      subject: 'Science',
      examDate: addDaysISO(todayStr, 6),
    },
    {
      id: 'seed-exam-maths',
      title: 'Maths Midterm',
      subject: 'Maths',
      examDate: addDaysISO(todayStr, 14),
    },
  ];

  return {
    version: 1,
    weeklyGoalHours: 10,
    sessions,
    exams,
  };
}

export function loadAppData(todayStr: string = getLocalTodayISO()): StudyAppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData(todayStr);
      saveAppData(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<StudyAppData>;
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !Array.isArray(parsed.sessions) ||
      typeof parsed.weeklyGoalHours !== 'number'
    ) {
      const seed = createSeedData(todayStr);
      saveAppData(seed);
      return seed;
    }

    return {
      version: 1,
      weeklyGoalHours: parsed.weeklyGoalHours > 0 ? parsed.weeklyGoalHours : 10,
      sessions: parsed.sessions,
      exams: Array.isArray(parsed.exams) ? parsed.exams : [],
    };
  } catch {
    return createSeedData(todayStr);
  }
}

export function saveAppData(data: StudyAppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
