import { describe, expect, it } from 'vitest';
import {
  filterStudyRecords,
  validateGoalInput,
  validateStudyEntryInput,
} from '../utils/filters';
import type { StudyRecord, Subject } from '../types/studysprint';

const TODAY = '2026-10-15';

const SUBJECTS: Subject[] = [
  {
    id: 'maths',
    code: 'MATH',
    name: 'Mathematics',
    instructor: 'Dr. A',
    credits: 4,
    targetHoursPerWeek: 4,
    color: 'cobalt',
    room: '101',
    progress: 0,
    objectives: [],
  },
  {
    id: 'sci',
    code: 'SCI',
    name: 'Science',
    instructor: 'Dr. B',
    credits: 4,
    targetHoursPerWeek: 3,
    color: 'kelly',
    room: '102',
    progress: 0,
    objectives: [],
  },
];

describe('F1 — Study session input validation', () => {
  const validInput = {
    topic: 'Linear Algebra',
    subjectId: 'maths',
    dateISO: TODAY,
    durationRaw: '45',
    focusScoreRaw: '88',
    confidenceRaw: '3',
  };

  it('accepts a complete valid session with confidence 1–5', () => {
    for (const c of ['1', '2', '3', '4', '5']) {
      expect(validateStudyEntryInput({ ...validInput, confidenceRaw: c }, SUBJECTS, TODAY)).toEqual({});
    }
  });

  it('rejects missing topic, subject, date, duration, focus score, or confidence', () => {
    const errors = validateStudyEntryInput(
      { topic: '   ', subjectId: '', dateISO: '', durationRaw: '', focusScoreRaw: '', confidenceRaw: '' },
      SUBJECTS,
      TODAY,
    );
    expect(errors.topic).toBeDefined();
    expect(errors.subjectId).toBeDefined();
    expect(errors.dateISO).toBeDefined();
    expect(errors.durationMinutes).toBeDefined();
    expect(errors.focusScore).toBeDefined();
    expect(errors.confidence).toBeDefined();
  });

  it('rejects zero, negative, non-numeric, decimal, and oversized durations', () => {
    for (const bad of ['0', '-15', 'abc', '45.5', '721']) {
      const errs = validateStudyEntryInput({ ...validInput, durationRaw: bad }, SUBJECTS, TODAY);
      expect(errs.durationMinutes).toBeDefined();
    }
  });

  it('rejects impossible calendar dates and future dates', () => {
    for (const badDate of ['2026-02-31', '2026-02-30', '2026-02-29', '2026-13-01', '2026-10-16']) {
      const errs = validateStudyEntryInput({ ...validInput, dateISO: badDate }, SUBJECTS, TODAY);
      expect(errs.dateISO).toBeDefined();
    }
  });

  it('rejects out-of-range or non-integer confidence and focus scores', () => {
    for (const badConf of ['0', '6', '2.5', 'hi', '']) {
      expect(validateStudyEntryInput({ ...validInput, confidenceRaw: badConf }, SUBJECTS, TODAY).confidence).toBeDefined();
    }
    for (const badFocus of ['0', '101', '85.5', 'x', '']) {
      expect(validateStudyEntryInput({ ...validInput, focusScoreRaw: badFocus }, SUBJECTS, TODAY).focusScore).toBeDefined();
    }
  });
});

describe('F5 — Weekly goal input validation', () => {
  it('accepts valid positive goal hours and real date', () => {
    expect(validateGoalInput('Weekly Target', '10', TODAY)).toEqual({});
    expect(validateGoalInput('Light Week', '2.5', '2026-10-20')).toEqual({});
  });

  it('rejects blank title, zero/negative/non-numeric/sub-minute/excessive hours, and invalid dates', () => {
    expect(validateGoalInput('', '10', TODAY).title).toBeDefined();
    expect(validateGoalInput('Goal', '0', TODAY).targetHours).toBeDefined();
    expect(validateGoalInput('Goal', '0.005', TODAY).targetHours).toBeDefined();
    expect(validateGoalInput('Goal', 'Infinity', TODAY).targetHours).toBeDefined();
    expect(validateGoalInput('Goal', '-2', TODAY).targetHours).toBeDefined();
    expect(validateGoalInput('Goal', '', TODAY).targetHours).toBeDefined();
    expect(validateGoalInput('Goal', '201', TODAY).targetHours).toBeDefined();
    expect(validateGoalInput('Goal', '10', '2026-02-31').dueDateISO).toBeDefined();
  });
});

describe('F4 — Search & filter engine', () => {
  const records: StudyRecord[] = [
    {
      id: 'r1',
      subjectId: 'maths',
      topic: 'Algebra practice',
      dateISO: '2026-10-15',
      durationMinutes: 45,
      mode: 'pomodoro',
      focusScore: 90,
      confidence: 3,
      notes: 'Quadratic equations',
    },
    {
      id: 'r2',
      subjectId: 'sci',
      topic: 'Optics lab prep',
      dateISO: '2026-10-12',
      durationMinutes: 60,
      mode: 'deep-work',
      focusScore: 84,
      confidence: 4,
      notes: 'Lenses and refraction',
    },
    {
      id: 'r3',
      subjectId: 'maths',
      topic: 'Geometry proofs',
      dateISO: '2026-10-08',
      durationMinutes: 30,
      mode: 'stopwatch',
      focusScore: 76,
      confidence: 2,
    },
  ];

  const baseFilters = {
    subjectId: 'all',
    mode: 'all' as const,
    searchQuery: '',
    dateFrom: '',
    dateTo: '',
  };

  it('filters by subject, mode, date range, and free-text search across topic/notes/code/name/date', () => {
    expect(filterStudyRecords(records, SUBJECTS, { ...baseFilters, subjectId: 'maths' }).map((r) => r.id)).toEqual(['r1', 'r3']);
    expect(filterStudyRecords(records, SUBJECTS, { ...baseFilters, mode: 'deep-work' }).map((r) => r.id)).toEqual(['r2']);
    expect(filterStudyRecords(records, SUBJECTS, { ...baseFilters, dateFrom: '2026-10-12', dateTo: '2026-10-15' }).map((r) => r.id)).toEqual(['r1', 'r2']);
    expect(filterStudyRecords(records, SUBJECTS, { ...baseFilters, searchQuery: 'refraction' }).map((r) => r.id)).toEqual(['r2']);
    expect(filterStudyRecords(records, SUBJECTS, { ...baseFilters, searchQuery: 'SCI' }).map((r) => r.id)).toEqual(['r2']);
    expect(filterStudyRecords(records, SUBJECTS, { ...baseFilters, searchQuery: '2026-10-08' }).map((r) => r.id)).toEqual(['r3']);
  });

  it('supports combined filters, empty result sets, and clearing filters', () => {
    expect(
      filterStudyRecords(records, SUBJECTS, {
        subjectId: 'maths',
        mode: 'pomodoro',
        searchQuery: 'quadratic',
        dateFrom: '2026-10-14',
        dateTo: '2026-10-15',
      }).map((r) => r.id),
    ).toEqual(['r1']);

    expect(
      filterStudyRecords(records, SUBJECTS, { ...baseFilters, searchQuery: 'nonexistent-topic' }),
    ).toEqual([]);

    expect(filterStudyRecords(records, SUBJECTS, baseFilters).length).toBe(3);
  });
});
