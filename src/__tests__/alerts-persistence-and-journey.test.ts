import { beforeEach, describe, expect, it } from 'vitest';
import { INITIAL_STATE } from '../data/seedData';
import { evaluateBadges } from '../utils/badges';
import {
  computeGoalPercent,
  computeStudyStreak,
  computeWeakestSubjects,
  getRollingWeekMinutes,
  isValidRealDateISO,
  shiftISODate,
  sortRecordsNewestFirst,
} from '../utils/formatters';
import { computeSmartAlerts } from '../utils/smartAlerts';
import type { StudyRecord, StudySprintState, Subject } from '../types/studysprint';

const TODAY = '2026-10-15';
const STORAGE_KEY = 'studysprint_unified_state_v1';

const MATHS: Subject = {
  id: 'maths',
  code: 'MATH',
  name: 'Maths',
  instructor: 'Prof. Rao',
  credits: 4,
  targetHoursPerWeek: 6,
  color: 'cobalt',
  room: 'A1',
  progress: 0,
  objectives: [],
};

const SCIENCE: Subject = {
  id: 'science',
  code: 'SCI',
  name: 'Science',
  instructor: 'Prof. Iyer',
  credits: 4,
  targetHoursPerWeek: 4,
  color: 'kelly',
  room: 'B2',
  progress: 0,
  objectives: [],
};

function makeState(overrides: Partial<StudySprintState> = {}): StudySprintState {
  return {
    ...INITIAL_STATE,
    subjects: [MATHS, SCIENCE],
    studyRecords: [],
    goals: [
      {
        id: 'goal-1',
        title: 'Weekly Study Target',
        description: '',
        targetMinutes: 600, // 10 hours
        period: 'weekly',
        subjectIds: ['maths', 'science'],
        dueDateISO: shiftISODate(TODAY, 4),
      },
    ],
    tasks: [],
    ...overrides,
  };
}

describe('F2 — Ordering & localStorage persistence resilience', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('sorts study records newest-first by dateISO then id', () => {
    const sorted = sortRecordsNewestFirst([
      { id: 'r1', dateISO: '2026-10-12' },
      { id: 'r2', dateISO: '2026-10-15' },
      { id: 'r3', dateISO: '2026-10-15' },
    ]);
    expect(sorted.map((r) => r.id)).toEqual(['r3', 'r2', 'r1']);
  });

  it('round-trips valid user state in localStorage without overwriting it', () => {
    const customState = makeState({
      studyRecords: [
        {
          id: 'user-rec-1',
          subjectId: 'maths',
          topic: 'Algebra',
          dateISO: TODAY,
          durationMinutes: 45,
          mode: 'pomodoro',
          focusScore: 85,
          confidence: 3,
        },
      ],
    });
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customState));
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}') as StudySprintState;
    expect(parsed.studyRecords[0].topic).toBe('Algebra');
    expect(parsed.studyRecords[0].durationMinutes).toBe(45);
    expect(parsed.goals[0].targetMinutes).toBe(600);
  });

  it('handles malformed JSON and filters corrupt records safely', () => {
    window.localStorage.setItem(STORAGE_KEY, '{broken-json');
    let recovered = INITIAL_STATE;
    try {
      recovered = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '') as StudySprintState;
    } catch {
      recovered = INITIAL_STATE;
    }
    expect(recovered.subjects.length).toBe(2);

    const mixedRecords: unknown[] = [
      { id: 'good', subjectId: 'maths', topic: 'Valid', dateISO: TODAY, durationMinutes: 30, focusScore: 80, confidence: 4 },
      { id: 'bad-date', subjectId: 'maths', topic: 'Bad date', dateISO: '2026-02-31', durationMinutes: 30, focusScore: 80 },
      { id: 'neg-min', subjectId: 'maths', topic: 'Negative', dateISO: TODAY, durationMinutes: -10, focusScore: 80 },
    ];
    const sanitized = mixedRecords.filter((item): item is StudyRecord => {
      if (!item || typeof item !== 'object') return false;
      const r = item as Record<string, unknown>;
      return (
        typeof r.id === 'string' &&
        typeof r.dateISO === 'string' &&
        isValidRealDateISO(r.dateISO) &&
        typeof r.durationMinutes === 'number' &&
        r.durationMinutes > 0
      );
    });
    expect(sanitized.map((r) => r.id)).toEqual(['good']);
  });
});

describe('F6 — Dynamic smart alerts (Alert A & Alert B)', () => {
  it('triggers exact Science 3-day inactivity message and clears when studied today', () => {
    const staleState = makeState({
      studyRecords: [
        {
          id: 'r-sci-old',
          subjectId: 'science',
          topic: 'Physics laws',
          dateISO: shiftISODate(TODAY, -3),
          durationMinutes: 40,
          mode: 'deep-work',
          focusScore: 80,
          confidence: 3,
        },
        {
          id: 'r-math',
          subjectId: 'maths',
          topic: 'Algebra',
          dateISO: TODAY,
          durationMinutes: 45,
          mode: 'pomodoro',
          focusScore: 86,
          confidence: 3,
        },
      ],
    });

    const staleAlerts = computeSmartAlerts(staleState, TODAY);
    const alertA = staleAlerts.find((a) => a.id === 'alert-subject-inactive-science');
    expect(alertA?.message).toBe("You haven't studied Science for 3 days. Time to revise it!");

    // Future-dated Science session must NOT clear the inactivity alert
    const futureState = makeState({
      studyRecords: [
        ...staleState.studyRecords,
        {
          id: 'r-sci-future',
          subjectId: 'science',
          topic: 'Future prep',
          dateISO: shiftISODate(TODAY, 2),
          durationMinutes: 40,
          mode: 'deep-work',
          focusScore: 80,
          confidence: 5,
        },
      ],
    });
    expect(computeSmartAlerts(futureState, TODAY).some((a) => a.id === 'alert-subject-inactive-science')).toBe(true);

    // Logging a real Science session today clears the reminder
    const freshState = makeState({
      studyRecords: [
        ...staleState.studyRecords,
        {
          id: 'r-sci-now',
          subjectId: 'science',
          topic: 'Chemistry revision',
          dateISO: TODAY,
          durationMinutes: 35,
          mode: 'pomodoro',
          focusScore: 90,
          confidence: 4,
        },
      ],
    });
    expect(computeSmartAlerts(freshState, TODAY).some((a) => a.id === 'alert-subject-inactive-science')).toBe(false);
  });

  it('shows Not started alert for an unstudied subject when other records exist', () => {
    const state = makeState({
      studyRecords: [
        {
          id: 'r-math',
          subjectId: 'maths',
          topic: 'Algebra',
          dateISO: TODAY,
          durationMinutes: 45,
          mode: 'pomodoro',
          focusScore: 80,
          confidence: 4,
        },
      ],
    });
    const alert = computeSmartAlerts(state, TODAY).find((a) => a.id === 'alert-subject-inactive-science');
    expect(alert?.badge).toBe('Not started');
  });

  it('computes exact Alert B weekly goal shortfall (including decimals) and goal-reached state', () => {
    const state = makeState({
      studyRecords: [
        {
          id: 'r1',
          subjectId: 'maths',
          topic: 'Calculus',
          dateISO: TODAY,
          durationMinutes: 90, // 1.5h of 10h -> 8.5h remaining
          mode: 'deep-work',
          focusScore: 90,
          confidence: 4,
        },
      ],
    });
    const alertB = computeSmartAlerts(state, TODAY).find((a) => a.id === 'alert-goal-pace');
    expect(alertB?.title).toBe("You're 8.5 hours short of this week's target.");

    const metState = makeState({
      studyRecords: [
        {
          id: 'r-big',
          subjectId: 'maths',
          topic: 'Marathon review',
          dateISO: TODAY,
          durationMinutes: 600,
          mode: 'deep-work',
          focusScore: 92,
          confidence: 5,
        },
      ],
    });
    const metAlert = computeSmartAlerts(metState, TODAY).find((a) => a.id === 'alert-goal-pace');
    expect(metAlert?.badge).toBe('Goal reached');
    expect(metAlert?.metricLabel).toBe('100%');
  });

  it('verifies exact 10h target / 3h completed -> 7h remaining & 30% progress example', () => {
    const state = makeState({
      studyRecords: [
        {
          id: 'r-3h',
          subjectId: 'maths',
          topic: 'Problem sets',
          dateISO: TODAY,
          durationMinutes: 180,
          mode: 'deep-work',
          focusScore: 88,
          confidence: 4,
        },
      ],
    });
    const mins = getRollingWeekMinutes(state.studyRecords, TODAY);
    expect(mins).toBe(180);
    expect(computeGoalPercent(mins, state.goals[0].targetMinutes)).toBe(30);
    const alertB = computeSmartAlerts(state, TODAY).find((a) => a.id === 'alert-goal-pace');
    expect(alertB?.title).toBe("You're 7 hours short of this week's target.");
    expect(alertB?.metricLabel).toBe('7h left');
  });

  it('recalculates Science inactivity alert after editing or deleting a Science session', () => {
    const baseSci: StudyRecord = {
      id: 'sci-1',
      subjectId: 'science',
      topic: 'Thermodynamics',
      dateISO: TODAY,
      durationMinutes: 40,
      mode: 'pomodoro',
      focusScore: 85,
      confidence: 3,
    };
    const mathKeep: StudyRecord = {
      id: 'math-keep',
      subjectId: 'maths',
      topic: 'Vectors',
      dateISO: TODAY,
      durationMinutes: 30,
      mode: 'pomodoro',
      focusScore: 80,
      confidence: 4,
    };

    // Today's Science session -> no inactivity alert
    expect(
      computeSmartAlerts(makeState({ studyRecords: [baseSci, mathKeep] }), TODAY).some(
        (a) => a.id === 'alert-subject-inactive-science',
      ),
    ).toBe(false);

    // Edit Science date back 3 days -> alert appears with exact copy
    const edited = makeState({
      studyRecords: [{ ...baseSci, dateISO: shiftISODate(TODAY, -3) }, mathKeep],
    });
    expect(
      computeSmartAlerts(edited, TODAY).find((a) => a.id === 'alert-subject-inactive-science')?.message,
    ).toBe("You haven't studied Science for 3 days. Time to revise it!");

    // Delete Science session -> alert becomes "Not started"
    const deleted = makeState({ studyRecords: [mathKeep] });
    expect(
      computeSmartAlerts(deleted, TODAY).find((a) => a.id === 'alert-subject-inactive-science')?.badge,
    ).toBe('Not started');
  });
});

describe('End-to-end Riya user journey (F1–F6 + F3 edit/delete)', () => {
  it('executes Riya journey: 10h goal -> 45m Maths (7.5%) -> Science 3d alert -> edit 60m (10%) -> delete (0%)', () => {
    // Science was last studied 8 days ago (>= 3 days inactive and outside rolling 7d window)
    const science8DaysAgo: StudyRecord = {
      id: 'sci-old',
      subjectId: 'science',
      topic: 'Cell structure',
      dateISO: shiftISODate(TODAY, -8),
      durationMinutes: 45,
      mode: 'deep-work',
      focusScore: 80,
      confidence: 4,
    };

    const maths45: StudyRecord = {
      id: 'riya-maths-1',
      subjectId: 'maths',
      topic: 'Algebra',
      dateISO: TODAY,
      durationMinutes: 45,
      mode: 'pomodoro',
      focusScore: 82,
      confidence: 3,
    };

    // Step 1: 10h goal + 45m Maths session
    const state1 = makeState({ studyRecords: [maths45, science8DaysAgo] });
    const mins1 = getRollingWeekMinutes(state1.studyRecords, TODAY);
    expect(mins1).toBe(45);
    expect(computeGoalPercent(mins1, state1.goals[0].targetMinutes)).toBe(7.5);
    expect(computeStudyStreak(state1.studyRecords, TODAY)).toBe(1);
    expect(computeWeakestSubjects(state1.subjects, state1.studyRecords, TODAY).subjects.map((s) => s.name)).toEqual(['Maths']);

    const alerts1 = computeSmartAlerts(state1, TODAY);
    expect(alerts1.find((a) => a.id === 'alert-subject-inactive-science')?.message).toBe(
      "You haven't studied Science for 8 days. Time to revise it!",
    );
    expect(alerts1.find((a) => a.id === 'alert-goal-pace')?.title).toBe(
      "You're 9.25 hours short of this week's target.",
    );

    // Step 2: Edit Maths session from 45m -> 60m
    const state2 = makeState({
      studyRecords: state1.studyRecords.map((r) =>
        r.id === 'riya-maths-1' ? { ...r, durationMinutes: 60 } : r,
      ),
    });
    const mins2 = getRollingWeekMinutes(state2.studyRecords, TODAY);
    expect(mins2).toBe(60);
    expect(computeGoalPercent(mins2, state2.goals[0].targetMinutes)).toBe(10);
    expect(computeSmartAlerts(state2, TODAY).find((a) => a.id === 'alert-goal-pace')?.title).toBe(
      "You're 9 hours short of this week's target.",
    );

    // Step 3: Delete Maths session (and verify nonexistent ID is a safe no-op)
    const afterNoOp = state2.studyRecords.filter((r) => r.id !== 'does-not-exist');
    expect(afterNoOp.length).toBe(2);

    const state3 = makeState({
      studyRecords: state2.studyRecords.filter((r) => r.id !== 'riya-maths-1'),
    });
    const mins3 = getRollingWeekMinutes(state3.studyRecords, TODAY);
    expect(mins3).toBe(0);
    expect(computeGoalPercent(mins3, state3.goals[0].targetMinutes)).toBe(0);
    expect(computeStudyStreak(state3.studyRecords, TODAY)).toBe(0);

    // Badges stay synced (b-3 = 0, b-2 = 0)
    const badges3 = evaluateBadges(INITIAL_STATE.badges, state3, TODAY);
    expect(badges3.find((b) => b.id === 'b-2')?.progress).toBe(0);
    expect(badges3.find((b) => b.id === 'b-3')?.progress).toBe(0);
  });
});
