import { describe, expect, it } from 'vitest';
import { INITIAL_STATE } from '../data/seedData';
import { evaluateBadges } from '../utils/badges';
import {
  computeGoalPercent,
  computeStudyStreak,
  computeWeakestSubjects,
  diffDaysFromISO,
  formatHoursClean,
  getRollingWeekMinutes,
  getRollingWeekRecords,
  isValidRealDateISO,
  shiftISODate,
} from '../utils/formatters';
import type { BadgeItem, StudyGoal, StudyRecord, StudyTask, Subject } from '../types/studysprint';

const TODAY = '2026-10-15';

function makeSubject(id: string, code: string, name: string): Subject {
  return {
    id,
    code,
    name,
    instructor: 'Instructor',
    credits: 3,
    targetHoursPerWeek: 3,
    color: 'cobalt',
    room: 'Room 101',
    progress: 0,
    objectives: [],
  };
}

function makeRecord(overrides: Partial<StudyRecord> & { id: string; subjectId: string; dateISO: string }): StudyRecord {
  return {
    topic: 'Review chapter',
    durationMinutes: 45,
    mode: 'pomodoro',
    focusScore: 85,
    ...overrides,
  };
}

describe('Date & formatting helpers', () => {
  it('validates real calendar dates and rejects impossible or malformed dates', () => {
    expect(isValidRealDateISO('2026-10-15')).toBe(true);
    expect(isValidRealDateISO('2024-02-29')).toBe(true); // leap year
    expect(isValidRealDateISO('2026-02-29')).toBe(false); // non-leap year
    expect(isValidRealDateISO('2026-02-30')).toBe(false);
    expect(isValidRealDateISO('2026-02-31')).toBe(false);
    expect(isValidRealDateISO('2026-13-01')).toBe(false);
    expect(isValidRealDateISO('2026-00-10')).toBe(false);
    expect(isValidRealDateISO('not-a-date')).toBe(false);
  });

  it('shifts ISO dates accurately across month/year and DST boundaries without drift', () => {
    expect(shiftISODate('2026-10-15', -1)).toBe('2026-10-14');
    expect(shiftISODate('2026-03-09', -1)).toBe('2026-03-08');
    expect(shiftISODate('2026-01-01', -1)).toBe('2025-12-31');
    expect(shiftISODate('2026-11-02', -2)).toBe('2026-10-31');
    expect(diffDaysFromISO('2026-10-12', '2026-10-15')).toBe(3);
  });

  it('computes goal percentages with 1-decimal precision and clamps to [0, 100]', () => {
    expect(computeGoalPercent(45, 600)).toBe(7.5);
    expect(computeGoalPercent(60, 600)).toBe(10);
    expect(computeGoalPercent(180, 600)).toBe(30);
    expect(computeGoalPercent(750, 600)).toBe(100);
    expect(computeGoalPercent(0, 600)).toBe(0);
    expect(computeGoalPercent(60, 0)).toBe(0);
    expect(computeGoalPercent(Number.NaN, 600)).toBe(0);
  });

  it('formats decimal hours cleanly without trailing zeros', () => {
    expect(formatHoursClean(0)).toBe('0');
    expect(formatHoursClean(60)).toBe('1');
    expect(formatHoursClean(420)).toBe('7');
    expect(formatHoursClean(510)).toBe('8.5');
    expect(formatHoursClean(45)).toBe('0.75');
  });
});

describe('Rolling 7-calendar-day window', () => {
  it('includes day 0 through day 6 and excludes day 7+, future dates, and invalid dates', () => {
    const records: StudyRecord[] = [
      makeRecord({ id: 'r-today', subjectId: 's1', dateISO: TODAY, durationMinutes: 30 }),
      makeRecord({ id: 'r-day6', subjectId: 's1', dateISO: shiftISODate(TODAY, -6), durationMinutes: 60 }),
      makeRecord({ id: 'r-day7', subjectId: 's1', dateISO: shiftISODate(TODAY, -7), durationMinutes: 120 }),
      makeRecord({ id: 'r-future', subjectId: 's1', dateISO: shiftISODate(TODAY, 1), durationMinutes: 90 }),
      makeRecord({ id: 'r-invalid', subjectId: 's1', dateISO: '2026-02-31', durationMinutes: 50 }),
    ];

    const rolling = getRollingWeekRecords(records, TODAY);
    expect(rolling.map((r) => r.id)).toEqual(['r-today', 'r-day6']);
    expect(getRollingWeekMinutes(records, TODAY)).toBe(90);
  });
});

describe('Weakest subject calculation', () => {
  const maths = makeSubject('maths', 'MATH', 'Maths');
  const science = makeSubject('sci', 'SCI', 'Science');
  const history = makeSubject('hist', 'HIST', 'History');

  it('excludes subjects with no valid confidence ratings rather than marking them weakest', () => {
    const records: StudyRecord[] = [
      makeRecord({ id: 'r1', subjectId: 'maths', dateISO: TODAY, confidence: 4 }),
      makeRecord({ id: 'r2', subjectId: 'sci', dateISO: TODAY, confidence: undefined }),
    ];

    const result = computeWeakestSubjects([maths, science, history], records, TODAY);
    expect(result.lowestAvg).toBe(4);
    expect(result.subjects.map((s) => s.id)).toEqual(['maths']);
    expect(result.averages.length).toBe(1);
  });

  it('returns tied lowest-confidence subjects transparently', () => {
    const records: StudyRecord[] = [
      makeRecord({ id: 'r1', subjectId: 'maths', dateISO: TODAY, confidence: 2 }),
      makeRecord({ id: 'r2', subjectId: 'sci', dateISO: TODAY, confidence: 2 }),
      makeRecord({ id: 'r3', subjectId: 'hist', dateISO: TODAY, confidence: 5 }),
    ];

    const result = computeWeakestSubjects([maths, science, history], records, TODAY);
    expect(result.lowestAvg).toBe(2);
    expect(result.subjects.map((s) => s.id).sort()).toEqual(['maths', 'sci']);
  });

  it('ignores future-dated and out-of-range confidence values', () => {
    const records: Array<{ subjectId: string; dateISO: string; confidence?: number }> = [
      { subjectId: 'maths', dateISO: shiftISODate(TODAY, 2), confidence: 1 },
      { subjectId: 'sci', dateISO: TODAY, confidence: 0 },
      { subjectId: 'hist', dateISO: TODAY, confidence: 4 },
    ];

    const result = computeWeakestSubjects([maths, science, history], records, TODAY);
    expect(result.lowestAvg).toBe(4);
    expect(result.subjects.map((s) => s.id)).toEqual(['hist']);
  });

  it('returns empty summary when no rated sessions exist', () => {
    const result = computeWeakestSubjects([maths, science], [], TODAY);
    expect(result.lowestAvg).toBeNull();
    expect(result.subjects).toEqual([]);
  });
});

describe('Dynamic study streak calculation', () => {
  it('counts consecutive active days ending today', () => {
    const records: StudyRecord[] = [
      makeRecord({ id: 'r1', subjectId: 's1', dateISO: TODAY }),
      makeRecord({ id: 'r2', subjectId: 's1', dateISO: shiftISODate(TODAY, -1) }),
      makeRecord({ id: 'r3', subjectId: 's1', dateISO: shiftISODate(TODAY, -2) }),
      makeRecord({ id: 'r4', subjectId: 's1', dateISO: shiftISODate(TODAY, -2) }), // duplicate date counts once
    ];
    expect(computeStudyStreak(records, TODAY)).toBe(3);
  });

  it('keeps streak alive when yesterday is logged but today has no session yet', () => {
    const records: StudyRecord[] = [
      makeRecord({ id: 'r1', subjectId: 's1', dateISO: shiftISODate(TODAY, -1) }),
      makeRecord({ id: 'r2', subjectId: 's1', dateISO: shiftISODate(TODAY, -2) }),
    ];
    expect(computeStudyStreak(records, TODAY)).toBe(2);
  });

  it('returns 0 when there is a gap before yesterday, when empty, or for future-only logs', () => {
    expect(computeStudyStreak([], TODAY)).toBe(0);
    expect(
      computeStudyStreak(
        [makeRecord({ id: 'r1', subjectId: 's1', dateISO: shiftISODate(TODAY, -2) })],
        TODAY,
      ),
    ).toBe(0);
    expect(
      computeStudyStreak(
        [makeRecord({ id: 'r1', subjectId: 's1', dateISO: shiftISODate(TODAY, 1) })],
        TODAY,
      ),
    ).toBe(0);
  });
});

describe('Central badge evaluation & deduplication', () => {
  const baseBadges: BadgeItem[] = INITIAL_STATE.badges.map((b) => ({ ...b }));
  const goal: StudyGoal = {
    id: 'g1',
    title: 'Weekly target',
    description: '',
    targetMinutes: 180,
    period: 'weekly',
    subjectIds: [],
    dueDateISO: shiftISODate(TODAY, 3),
  };
  const tasks: StudyTask[] = [
    { id: 't1', subjectId: 's1', title: 'Task 1', dueLabel: 'Today', dueDateISO: TODAY, estimatedMinutes: 30, priority: 'high', completed: true },
    { id: 't2', subjectId: 's1', title: 'Task 2', dueLabel: 'Today', dueDateISO: TODAY, estimatedMinutes: 30, priority: 'low', completed: false },
  ];

  it('deduplicates duplicate badge IDs and evaluates b-1 through b-4 accurately', () => {
    const duplicated = [...baseBadges, { ...baseBadges[0] }];
    const records: StudyRecord[] = [0, -1, -2, -3, -4].map((offset, idx) =>
      makeRecord({ id: `r${idx}`, subjectId: 's1', dateISO: shiftISODate(TODAY, offset), durationMinutes: 40 }),
    ); // 5-day streak, 200 min total

    const evaluated = evaluateBadges(duplicated, { studyRecords: records, goals: [goal], tasks }, TODAY);
    expect(evaluated.length).toBe(4);
    expect(evaluated.find((b) => b.id === 'b-1')?.unlocked).toBe(true);
    expect(evaluated.find((b) => b.id === 'b-2')?.unlocked).toBe(true);
    expect(evaluated.find((b) => b.id === 'b-2')?.progress).toBe(5);
    expect(evaluated.find((b) => b.id === 'b-3')?.unlocked).toBe(true);
    expect(evaluated.find((b) => b.id === 'b-3')?.progress).toBe(200);
    expect(evaluated.find((b) => b.id === 'b-4')?.unlocked).toBe(false);
    expect(evaluated.find((b) => b.id === 'b-4')?.progress).toBe(1);
  });

  it('re-locks b-2 and b-3 immediately when supporting records are deleted', () => {
    const records: StudyRecord[] = [0, -1, -2].map((offset, idx) =>
      makeRecord({ id: `r${idx}`, subjectId: 's1', dateISO: shiftISODate(TODAY, offset), durationMinutes: 40 }),
    ); // 3-day streak, 120 min

    const evaluated = evaluateBadges(baseBadges, { studyRecords: records, goals: [goal], tasks }, TODAY);
    expect(evaluated.find((b) => b.id === 'b-2')?.unlocked).toBe(false);
    expect(evaluated.find((b) => b.id === 'b-2')?.progress).toBe(3);
    expect(evaluated.find((b) => b.id === 'b-3')?.unlocked).toBe(false);
    expect(evaluated.find((b) => b.id === 'b-3')?.progress).toBe(120);
  });
});

describe('Starter INITIAL_STATE seed integrity', () => {
  it('provides rated fictional confidence values yielding BIO 210 weakest and 3-day streak', () => {
    const todayISO = INITIAL_STATE.studyRecords[0].dateISO; // formatISODate(0)
    const weakest = computeWeakestSubjects(INITIAL_STATE.subjects, INITIAL_STATE.studyRecords, todayISO);
    expect(weakest.lowestAvg).toBe(2);
    expect(weakest.subjects.map((s) => s.code)).toEqual(['BIO 210']);

    const streak = computeStudyStreak(INITIAL_STATE.studyRecords, todayISO);
    expect(streak).toBe(3);
    expect(INITIAL_STATE.profile.streakDays).toBe(3);

    const b2 = evaluateBadges(INITIAL_STATE.badges, INITIAL_STATE, todayISO).find((b) => b.id === 'b-2');
    expect(b2?.progress).toBe(3);
    expect(b2?.unlocked).toBe(false);
  });
});
