import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysISO,
  computeAchievements,
  computeBestStreak,
  computeConfidenceDistribution,
  computeDailyTotals,
  computeLongestSession,
  computeStudyStreak,
  computeSubjectStats,
  computeWeeklyConsistency,
  diffDaysISO,
  filterSessions,
  generateCoachPlan,
  generateSmartAlerts,
  getOverallConfidence,
  getTodayMinutes,
  getWeakestSubject,
  getWeeklyProgress,
  getWeeklyTotalMinutes,
  isInLast7Days,
  parseISODateStrict,
  sortSessionsNewestFirst,
  validateGoalInput,
  validateSessionInput,
} from './studyLogic';
import { createSeedData } from './storage';
import { getAccentTokens } from './theme';

const TODAY = '2026-12-17';

test('parseISODateStrict rejects impossible calendar dates and accepts valid ones', () => {
  assert.deepEqual(parseISODateStrict('2026-12-17'), { year: 2026, month: 12, day: 17 });
  assert.deepEqual(parseISODateStrict('2024-02-29'), { year: 2024, month: 2, day: 29 }); // leap year
  assert.equal(parseISODateStrict('2025-02-29'), null); // non-leap year
  assert.equal(parseISODateStrict('2026-02-30'), null);
  assert.equal(parseISODateStrict('2026-13-01'), null);
  assert.equal(parseISODateStrict('2026-00-10'), null);
  assert.equal(parseISODateStrict('invalid'), null);
});

test('date math addDaysISO and diffDaysISO work cleanly across month boundaries', () => {
  assert.equal(addDaysISO('2026-12-01', -1), '2026-11-30');
  assert.equal(addDaysISO('2026-12-17', -6), '2026-12-11');
  assert.equal(diffDaysISO('2026-12-17', '2026-12-14'), 3);
});

test('validateSessionInput rejects blank fields, negative numbers, impossible dates, and future dates', () => {
  const badEmpty = validateSessionInput(
    { date: '', subject: ' ', minutes: '', confidence: 0 },
    TODAY,
  );
  assert.equal(badEmpty.valid, false);
  assert.ok(badEmpty.errors.date);
  assert.ok(badEmpty.errors.subject);
  assert.ok(badEmpty.errors.minutes);
  assert.ok(badEmpty.errors.confidence);

  const badNegAndImpossible = validateSessionInput(
    { date: '2026-02-30', subject: 'Maths', minutes: -15, confidence: 3 },
    TODAY,
  );
  assert.equal(badNegAndImpossible.valid, false);
  assert.ok(badNegAndImpossible.errors.date);
  assert.ok(badNegAndImpossible.errors.minutes);

  const badFuture = validateSessionInput(
    { date: '2026-12-18', subject: 'Maths', minutes: 45, confidence: 3 },
    TODAY,
  );
  assert.equal(badFuture.valid, false);
  assert.ok(badFuture.errors.date);

  const good = validateSessionInput(
    { date: TODAY, subject: 'Maths', topic: 'Algebra', minutes: 45, confidence: 3 },
    TODAY,
  );
  assert.equal(good.valid, true);
  assert.equal(good.normalized?.minutes, 45);
  assert.equal(good.normalized?.subject, 'Maths');
});

test('validateGoalInput enforces positive bounded weekly hours', () => {
  assert.equal(validateGoalInput('').valid, false);
  assert.equal(validateGoalInput('0').valid, false);
  assert.equal(validateGoalInput('-5').valid, false);
  assert.equal(validateGoalInput('200').valid, false);
  assert.equal(validateGoalInput('10').value, 10);
});

test('7-day window includes today and the 6 days before it', () => {
  assert.equal(isInLast7Days('2026-12-17', TODAY), true);
  assert.equal(isInLast7Days('2026-12-11', TODAY), true);
  assert.equal(isInLast7Days('2026-12-10', TODAY), false);
});

test('seed data produces expected weekly hours, weakest subject, and smart alerts', () => {
  const seed = createSeedData(TODAY);
  const weeklyMinutes = getWeeklyTotalMinutes(seed.sessions, TODAY);
  assert.equal(weeklyMinutes, 180); // 3.0 hrs

  const progress = getWeeklyProgress(weeklyMinutes, seed.weeklyGoalHours);
  assert.equal(progress.weeklyHours, 3);
  assert.equal(progress.remainingHours, 7);
  assert.equal(progress.percent, 30);

  const stats = computeSubjectStats(seed.sessions, TODAY);
  const weakest = getWeakestSubject(stats);
  assert.equal(weakest?.subject, 'History');
  assert.equal(weakest?.avgConfidence, 2);

  const alerts = generateSmartAlerts(seed.sessions, seed.weeklyGoalHours, TODAY);
  assert.ok(
    alerts.some((a) => a.message === 'You haven’t studied Science for 3 days. Time to revise it!'),
  );
  assert.ok(
    alerts.some((a) => a.message === 'You’re 7 hours short of this week’s target.'),
  );
});

test('adding a recent Science session clears the Science inactivity alert and updates weekly gap', () => {
  const seed = createSeedData(TODAY);
  const updatedSessions = [
    ...seed.sessions,
    {
      id: 'new-sci',
      date: TODAY,
      subject: 'Science',
      topic: 'Physics Review',
      minutes: 120,
      confidence: 4 as const,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
  ];
  const alerts = generateSmartAlerts(updatedSessions, seed.weeklyGoalHours, TODAY);
  assert.equal(
    alerts.some((a) => a.id === 'inactive-science'),
    false,
  );
  assert.ok(
    alerts.some((a) => a.message === 'You’re 5 hours short of this week’s target.'),
  );
});

test('sorting, filtering, daily totals, and streak calculations behave accurately', () => {
  const seed = createSeedData(TODAY);
  const sorted = sortSessionsNewestFirst(seed.sessions);
  assert.equal(sorted[0].date, TODAY);
  assert.equal(sorted[sorted.length - 1].date, '2026-12-14');

  const filteredMaths = filterSessions(seed.sessions, {
    search: 'algebra',
    subject: 'Maths',
    startDate: '',
    endDate: '',
  });
  assert.equal(filteredMaths.length, 1);
  assert.equal(filteredMaths[0].subject, 'Maths');

  const daily = computeDailyTotals(seed.sessions, TODAY);
  assert.equal(daily.length, 7);
  assert.equal(daily[6].minutes, 60);

  assert.equal(computeStudyStreak(seed.sessions, TODAY), 4);
});

test('today minutes, overall confidence, best streak, longest session, and achievements compute cleanly', () => {
  const seed = createSeedData(TODAY);
  assert.equal(getTodayMinutes(seed.sessions, TODAY), 60);
  assert.equal(getOverallConfidence(seed.sessions), 3);
  assert.equal(computeBestStreak(seed.sessions), 4);
  assert.equal(computeLongestSession(seed.sessions)?.minutes, 60);

  const achievements = computeAchievements(seed.sessions, seed.weeklyGoalHours, TODAY);
  const threeDay = achievements.find((a) => a.id === 'streak-3-days');
  const sevenDay = achievements.find((a) => a.id === 'streak-7-days');
  const deepFocus = achievements.find((a) => a.id === 'longest-60');
  const wellRounded = achievements.find((a) => a.id === 'balanced-subjects');

  assert.equal(threeDay?.unlocked, true);
  assert.equal(sevenDay?.unlocked, false);
  assert.equal(deepFocus?.unlocked, true);
  assert.equal(wellRounded?.unlocked, true);
});

test('confidence distribution and weekly consistency compute accurate metrics', () => {
  const seed = createSeedData(TODAY);
  const dist = computeConfidenceDistribution(seed.sessions);
  assert.equal(dist.length, 5);
  assert.equal(dist[0].rating, 5);
  assert.equal(dist[4].rating, 1);
  assert.equal(dist.reduce((sum, b) => sum + b.count, 0), seed.sessions.length);

  const consistency = computeWeeklyConsistency(seed.sessions, TODAY);
  assert.equal(consistency.activeDays, 4);
  assert.equal(consistency.totalDays, 7);
  assert.equal(consistency.consistencyPercent, 57);
  assert.equal(consistency.averageMinutesPerActiveDay, 45);
});

test('Coach plan generates actionable guidance and reminders without exposing rule/API jargon', () => {
  const seed = createSeedData(TODAY);
  const plan = generateCoachPlan(seed.sessions, seed.exams, seed.weeklyGoalHours, TODAY);
  assert.ok(plan.advices.some((a) => a.id === 'coach-inactive-science'));
  assert.ok(plan.advices.some((a) => a.id === 'coach-weakest-history'));
  assert.ok(plan.advices.some((a) => a.id.startsWith('coach-exam-')));
  assert.ok(plan.reminders.length >= 3);

  const serialized = JSON.stringify(plan).toLowerCase();
  assert.equal(serialized.includes('offline rule'), false);
  assert.equal(serialized.includes('rule-based'), false);
  assert.equal(serialized.includes('no api'), false);

  const emptyPlan = generateCoachPlan([], [], 10, TODAY);
  assert.equal(emptyPlan.advices[0].id, 'coach-start');
});

test('getAccentTokens ensures readable contrast for dark and light theme colors', () => {
  const brightYellow = getAccentTokens('#FACC15');
  assert.equal(brightYellow.accentContrast, '#0F172A');

  const deepBlue = getAccentTokens('#2563EB');
  assert.equal(deepBlue.accentContrast, '#FFFFFF');
});
