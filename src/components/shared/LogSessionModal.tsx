import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import { useStudySprint } from '../../context/StudySprintContext';
import { formatISODate } from '../../data/seedData';
import type { StudyRecord } from '../../types/studysprint';
import { cn } from '../../utils/cn';
import { validateStudyEntryInput, type StudyEntryValidationErrors } from '../../utils/filters';
import { Modal } from './Modal';

interface LogSessionModalProps {
  open: boolean;
  onClose: () => void;
  defaultSubjectId?: string;
  editingRecord?: StudyRecord | null;
}

type FormErrors = StudyEntryValidationErrors;

export function LogSessionModal({
  open,
  onClose,
  defaultSubjectId,
  editingRecord,
}: LogSessionModalProps) {
  const { state, addStudyRecord, updateStudyRecord } = useStudySprint();
  const isEditing = Boolean(editingRecord);

  const [subjectId, setSubjectId] = useState(defaultSubjectId ?? state.subjects[0]?.id ?? '');
  const [topic, setTopic] = useState('');
  const [dateISO, setDateISO] = useState(formatISODate(0));
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [focusScore, setFocusScore] = useState('90');
  const [mode, setMode] = useState<StudyRecord['mode']>('pomodoro');
  const [confidence, setConfidence] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    submittingRef.current = false;
    if (editingRecord) {
      setSubjectId(editingRecord.subjectId);
      setTopic(editingRecord.topic);
      setDateISO(editingRecord.dateISO);
      setDurationMinutes(String(editingRecord.durationMinutes));
      setFocusScore(String(editingRecord.focusScore));
      setMode(editingRecord.mode);
      setConfidence(editingRecord.confidence ? String(editingRecord.confidence) : '');
      setNotes(editingRecord.notes ?? '');
    } else {
      setSubjectId(defaultSubjectId ?? state.subjects[0]?.id ?? '');
      setTopic('');
      setDateISO(formatISODate(0));
      setDurationMinutes('45');
      setFocusScore('90');
      setMode('pomodoro');
      setConfidence('');
      setNotes('');
    }
    setErrors({});
  }, [open, editingRecord, defaultSubjectId, state.subjects]);

  const validate = (): FormErrors =>
    validateStudyEntryInput(
      {
        topic,
        subjectId,
        dateISO,
        durationRaw: durationMinutes,
        focusScoreRaw: focusScore,
        confidenceRaw: confidence,
      },
      state.subjects,
      formatISODate(0),
    );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    submittingRef.current = true;
    const payload: Omit<StudyRecord, 'id'> = {
      subjectId,
      topic: topic.trim(),
      durationMinutes: Number(durationMinutes.trim()),
      dateISO: dateISO.trim(),
      mode,
      focusScore: Number(focusScore.trim()),
      confidence: Number(confidence.trim()) as 1 | 2 | 3 | 4 | 5,
      notes: notes.trim() || undefined,
    };

    if (editingRecord) {
      updateStudyRecord(editingRecord.id, payload);
    } else {
      addStudyRecord(payload);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit study entry' : 'Add study entry'}
      subtitle={
        isEditing
          ? 'Correct any detail below. Totals, charts, progress, and alerts update immediately.'
          : 'Log a completed study session to your StudySprint history.'
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="entry-topic"
            className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1"
          >
            Topic / What did you study? <span className="text-coral-shape">*</span>
          </label>
          <input
            id="entry-topic"
            type="text"
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              if (errors.topic) setErrors((prev) => ({ ...prev, topic: undefined }));
            }}
            placeholder="e.g., Dynamic programming review"
            autoFocus
            className={cn(
              'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container text-sm text-ink-navy dark:text-dark-on-surface focus:outline-none',
              errors.topic
                ? 'border-coral-shape focus:border-coral-shape'
                : 'border-ink-navy dark:border-dark-outline-variant focus:border-light-primary',
            )}
          />
          {errors.topic && (
            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-coral-shape" role="alert">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.topic}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="entry-subject"
              className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1"
            >
              Subject / Category <span className="text-coral-shape">*</span>
            </label>
            <select
              id="entry-subject"
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value);
                if (errors.subjectId) setErrors((prev) => ({ ...prev, subjectId: undefined }));
              }}
              className={cn(
                'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container text-sm text-ink-navy dark:text-dark-on-surface',
                errors.subjectId ? 'border-coral-shape' : 'border-ink-navy dark:border-dark-outline-variant',
              )}
            >
              {state.subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code} — {sub.name}
                </option>
              ))}
            </select>
            {errors.subjectId && (
              <p className="mt-1 text-xs font-medium text-coral-shape" role="alert">
                {errors.subjectId}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="entry-date"
              className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1"
            >
              Study date <span className="text-coral-shape">*</span>
            </label>
            <input
              id="entry-date"
              type="date"
              max={formatISODate(0)}
              value={dateISO}
              onChange={(e) => {
                setDateISO(e.target.value);
                if (errors.dateISO) setErrors((prev) => ({ ...prev, dateISO: undefined }));
              }}
              className={cn(
                'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container text-sm font-mono text-ink-navy dark:text-dark-on-surface',
                errors.dateISO ? 'border-coral-shape' : 'border-ink-navy dark:border-dark-outline-variant',
              )}
            />
            {errors.dateISO && (
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-coral-shape" role="alert">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.dateISO}</span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="entry-duration"
              className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1"
            >
              Minutes <span className="text-coral-shape">*</span>
            </label>
            <input
              id="entry-duration"
              type="number"
              inputMode="numeric"
              value={durationMinutes}
              onChange={(e) => {
                setDurationMinutes(e.target.value);
                if (errors.durationMinutes) {
                  setErrors((prev) => ({ ...prev, durationMinutes: undefined }));
                }
              }}
              className={cn(
                'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container text-sm font-mono tabular-nums text-ink-navy dark:text-dark-on-surface',
                errors.durationMinutes
                  ? 'border-coral-shape'
                  : 'border-ink-navy dark:border-dark-outline-variant',
              )}
            />
            {errors.durationMinutes && (
              <p className="mt-1 text-xs font-medium text-coral-shape" role="alert">
                {errors.durationMinutes}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="entry-focus"
              className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1"
            >
              Focus (1–100) <span className="text-coral-shape">*</span>
            </label>
            <input
              id="entry-focus"
              type="number"
              inputMode="numeric"
              value={focusScore}
              onChange={(e) => {
                setFocusScore(e.target.value);
                if (errors.focusScore) setErrors((prev) => ({ ...prev, focusScore: undefined }));
              }}
              className={cn(
                'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container text-sm font-mono tabular-nums text-ink-navy dark:text-dark-on-surface',
                errors.focusScore
                  ? 'border-coral-shape'
                  : 'border-ink-navy dark:border-dark-outline-variant',
              )}
            />
            {errors.focusScore && (
              <p className="mt-1 text-xs font-medium text-coral-shape" role="alert">
                {errors.focusScore}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="entry-mode"
              className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1"
            >
              Mode
            </label>
            <select
              id="entry-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as StudyRecord['mode'])}
              className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm text-ink-navy dark:text-dark-on-surface"
            >
              <option value="pomodoro">Pomodoro</option>
              <option value="deep-work">Deep work</option>
              <option value="stopwatch">Stopwatch</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="entry-confidence"
              className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1"
            >
              Confidence (1–5) <span className="text-coral-shape">*</span>
            </label>
            <select
              id="entry-confidence"
              value={confidence}
              onChange={(e) => {
                setConfidence(e.target.value);
                if (errors.confidence) setErrors((prev) => ({ ...prev, confidence: undefined }));
              }}
              className={cn(
                'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container text-sm text-ink-navy dark:text-dark-on-surface',
                errors.confidence
                  ? 'border-coral-shape'
                  : 'border-ink-navy dark:border-dark-outline-variant',
              )}
            >
              <option value="">Select confidence (1–5)</option>
              <option value="1">1 / 5 — Needs review</option>
              <option value="2">2 / 5 — Shaky</option>
              <option value="3">3 / 5 — Moderate</option>
              <option value="4">4 / 5 — Solid</option>
              <option value="5">5 / 5 — Mastered</option>
            </select>
            {errors.confidence && (
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-coral-shape" role="alert">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.confidence}</span>
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="entry-notes"
              className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1"
            >
              Notes (optional)
            </label>
            <textarea
              id="entry-notes"
              rows={1}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Key takeaways or next step..."
              className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm text-ink-navy dark:text-dark-on-surface resize-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant text-sm font-semibold text-ink-navy dark:text-dark-on-surface"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-DEFAULT border-2 border-ink-navy bg-light-primary text-white text-sm font-semibold hover:bg-cobalt-shape btn-tactile"
          >
            {isEditing ? 'Save changes' : 'Save entry'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
