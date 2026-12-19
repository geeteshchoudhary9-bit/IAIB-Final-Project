import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import { useStudySprint } from '../../context/StudySprintContext';
import { formatISODate } from '../../data/seedData';
import type { TaskPriority } from '../../types/studysprint';
import { cn } from '../../utils/cn';
import { isValidRealDateISO } from '../../utils/formatters';
import { Modal } from './Modal';

interface AddTaskModalProps {
  open: boolean;
  onClose: () => void;
}

interface TaskErrors {
  title?: string;
  estimatedMinutes?: string;
  dueDateISO?: string;
}

export function AddTaskModal({ open, onClose }: AddTaskModalProps) {
  const { state, addTask } = useStudySprint();
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState(state.subjects[0]?.id ?? '');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [estimatedMinutes, setEstimatedMinutes] = useState('30');
  const [dueDateISO, setDueDateISO] = useState(formatISODate(0));
  const [errors, setErrors] = useState<TaskErrors>({});

  useEffect(() => {
    if (!open) return;
    setTitle('');
    setSubjectId(state.subjects[0]?.id ?? '');
    setPriority('medium');
    setEstimatedMinutes('30');
    setDueDateISO(formatISODate(0));
    setErrors({});
  }, [open, state.subjects]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next: TaskErrors = {};
    const trimmed = title.trim();
    if (!trimmed) {
      next.title = 'Please enter a task title.';
    }

    const mins = Number(estimatedMinutes.trim());
    if (!estimatedMinutes.trim() || Number.isNaN(mins) || !Number.isInteger(mins) || mins < 5) {
      next.estimatedMinutes = 'Enter a whole number (at least 5 min).';
    } else if (mins > 240) {
      next.estimatedMinutes = 'Estimate cannot exceed 240 min.';
    }

    if (!dueDateISO.trim() || !isValidRealDateISO(dueDateISO.trim())) {
      next.dueDateISO = 'Enter a valid calendar date.';
    }

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    const safeSubjectId = state.subjects.some((s) => s.id === subjectId)
      ? subjectId
      : (state.subjects[0]?.id ?? 'cs301');

    addTask({
      subjectId: safeSubjectId,
      title: trimmed,
      priority,
      estimatedMinutes: mins,
      dueDateISO: dueDateISO.trim(),
      dueLabel: dueDateISO.trim() === formatISODate(0) ? 'Today' : dueDateISO.trim(),
      completed: false,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add study task"
      subtitle="Attach a focused action item to one of your active subjects."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1">
            Task title <span className="text-coral-shape">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
            }}
            placeholder="e.g., Practice recursion trace problems"
            autoFocus
            className={cn(
              'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container text-sm text-ink-navy dark:text-dark-on-surface focus:outline-none focus:border-light-primary',
              errors.title ? 'border-coral-shape' : 'border-ink-navy dark:border-dark-outline-variant',
            )}
          />
          {errors.title && (
            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-coral-shape" role="alert">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.title}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1">
              Subject
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm text-ink-navy dark:text-dark-on-surface"
            >
              {state.subjects.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.code} — {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm text-ink-navy dark:text-dark-on-surface"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1">
              Estimated minutes
            </label>
            <input
              type="number"
              inputMode="numeric"
              min={5}
              max={240}
              step={5}
              value={estimatedMinutes}
              onChange={(e) => {
                setEstimatedMinutes(e.target.value);
                if (errors.estimatedMinutes) setErrors((p) => ({ ...p, estimatedMinutes: undefined }));
              }}
              className={cn(
                'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container text-sm font-mono tabular-nums text-ink-navy dark:text-dark-on-surface',
                errors.estimatedMinutes ? 'border-coral-shape' : 'border-ink-navy dark:border-dark-outline-variant',
              )}
            />
            {errors.estimatedMinutes && (
              <p className="mt-1 text-xs font-medium text-coral-shape" role="alert">
                {errors.estimatedMinutes}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1">
              Due date
            </label>
            <input
              type="date"
              value={dueDateISO}
              onChange={(e) => {
                setDueDateISO(e.target.value);
                if (errors.dueDateISO) setErrors((p) => ({ ...p, dueDateISO: undefined }));
              }}
              className={cn(
                'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container text-sm font-mono text-ink-navy dark:text-dark-on-surface',
                errors.dueDateISO ? 'border-coral-shape' : 'border-ink-navy dark:border-dark-outline-variant',
              )}
            />
            {errors.dueDateISO && (
              <p className="mt-1 text-xs font-medium text-coral-shape" role="alert">
                {errors.dueDateISO}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant text-sm font-semibold text-ink-navy dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-DEFAULT border-2 border-ink-navy bg-light-primary text-white text-sm font-semibold hover:bg-cobalt-shape btn-tactile"
          >
            Save task
          </button>
        </div>
      </form>
    </Modal>
  );
}
