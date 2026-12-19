import type { StudyRecord, Subject } from '../types/studysprint';
import { isValidRealDateISO } from './formatters';

export interface StudyRecordFilters {
  subjectId: 'all' | string;
  mode: 'all' | StudyRecord['mode'];
  searchQuery: string;
  dateFrom: string;
  dateTo: string;
}

/**
 * Pure F4 filter engine shared by AnalyticsPage and automated tests.
 * Combines subject/category, mode, date range, and free-text search.
 */
export function filterStudyRecords(
  records: StudyRecord[],
  subjects: Subject[],
  filters: StudyRecordFilters,
): StudyRecord[] {
  const q = filters.searchQuery.trim().toLowerCase();
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  return records.filter((rec) => {
    if (filters.subjectId !== 'all' && rec.subjectId !== filters.subjectId) return false;
    if (filters.mode !== 'all' && rec.mode !== filters.mode) return false;
    if (filters.dateFrom && rec.dateISO < filters.dateFrom) return false;
    if (filters.dateTo && rec.dateISO > filters.dateTo) return false;
    if (q) {
      const sub = subjectMap.get(rec.subjectId);
      const haystack = [
        rec.topic,
        rec.notes ?? '',
        rec.mode,
        rec.dateISO,
        sub?.code ?? '',
        sub?.name ?? '',
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export interface StudyEntryValidationInput {
  topic: string;
  subjectId: string;
  dateISO: string;
  durationRaw: string;
  focusScoreRaw: string;
  confidenceRaw: string;
}

export interface StudyEntryValidationErrors {
  topic?: string;
  subjectId?: string;
  dateISO?: string;
  durationMinutes?: string;
  focusScore?: string;
  confidence?: string;
}

/**
 * Shared F1/F3 study entry validator ensuring consistent rules across forms and tests.
 */
export function validateStudyEntryInput(
  input: StudyEntryValidationInput,
  subjects: Pick<Subject, 'id'>[],
  todayISO: string,
): StudyEntryValidationErrors {
  const errors: StudyEntryValidationErrors = {};
  const trimmedTopic = input.topic.trim();
  if (!trimmedTopic) {
    errors.topic = 'Please enter a study topic.';
  } else if (trimmedTopic.length < 2) {
    errors.topic = 'Topic must be at least 2 characters.';
  }

  if (!input.subjectId || !subjects.some((s) => s.id === input.subjectId)) {
    errors.subjectId = 'Select a valid subject.';
  }

  const trimmedDate = input.dateISO.trim();
  if (!trimmedDate) {
    errors.dateISO = 'Please choose a study date.';
  } else if (!isValidRealDateISO(trimmedDate)) {
    errors.dateISO = 'Enter a valid calendar date (YYYY-MM-DD).';
  } else if (trimmedDate > todayISO) {
    errors.dateISO = 'Study date cannot be in the future.';
  }

  const rawDuration = input.durationRaw.trim();
  const parsedDuration = Number(rawDuration);
  if (!rawDuration || Number.isNaN(parsedDuration)) {
    errors.durationMinutes = 'Enter a duration in minutes.';
  } else if (!Number.isInteger(parsedDuration) || parsedDuration <= 0) {
    errors.durationMinutes = 'Duration must be a positive whole number.';
  } else if (parsedDuration > 720) {
    errors.durationMinutes = 'Duration cannot exceed 720 minutes (12 hours).';
  }

  const rawScore = input.focusScoreRaw.trim();
  const parsedScore = Number(rawScore);
  if (!rawScore || Number.isNaN(parsedScore)) {
    errors.focusScore = 'Enter a focus score from 1 to 100.';
  } else if (!Number.isInteger(parsedScore) || parsedScore < 1 || parsedScore > 100) {
    errors.focusScore = 'Focus score must be a whole number between 1 and 100.';
  }

  const rawConf = input.confidenceRaw.trim();
  const parsedConf = Number(rawConf);
  if (!rawConf || Number.isNaN(parsedConf)) {
    errors.confidence = 'Select a confidence rating from 1 to 5.';
  } else if (!Number.isInteger(parsedConf) || parsedConf < 1 || parsedConf > 5) {
    errors.confidence = 'Confidence must be a whole number between 1 and 5.';
  }

  return errors;
}

export interface GoalValidationErrors {
  title?: string;
  targetHours?: string;
  dueDateISO?: string;
}

export function validateGoalInput(
  title: string,
  targetHoursRaw: string,
  dueDateISO: string,
): GoalValidationErrors {
  const errors: GoalValidationErrors = {};
  if (!title.trim()) {
    errors.title = 'Enter a goal title.';
  }

  const trimmedHours = targetHoursRaw.trim();
  const hrs = Number(trimmedHours);
  if (!trimmedHours || Number.isNaN(hrs) || !Number.isFinite(hrs) || hrs <= 0) {
    errors.targetHours = 'Target hours must be a positive number.';
  } else if (Math.round(hrs * 60) < 1) {
    errors.targetHours = 'Target must be at least 1 minute (0.02 hrs).';
  } else if (hrs > 200) {
    errors.targetHours = 'Target hours cannot exceed 200.';
  }

  const trimmedDue = dueDateISO.trim();
  if (!trimmedDue || !isValidRealDateISO(trimmedDue)) {
    errors.dueDateISO = 'Enter a valid calendar date.';
  }

  return errors;
}
