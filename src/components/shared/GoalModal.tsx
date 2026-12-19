import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import { useStudySprint } from '../../context/StudySprintContext';
import { formatISODate } from '../../data/seedData';
import type { StudyGoal } from '../../types/studysprint';
import { cn } from '../../utils/cn';
import { validateGoalInput, type GoalValidationErrors } from '../../utils/filters';
import { Modal } from './Modal';

interface GoalModalProps {
  open: boolean;
  onClose: () => void;
  goal?: StudyGoal;
}

type GoalErrors = GoalValidationErrors;

export function GoalModal({ open, onClose, goal }: GoalModalProps) {
  const { state, updateGoal } = useStudySprint();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetHours, setTargetHours] = useState('6');
  const [period, setPeriod] = useState<StudyGoal['period']>('weekly');
  const [dueDateISO, setDueDateISO] = useState(formatISODate(4));
  const [errors, setErrors] = useState<GoalErrors>({});
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    submittingRef.current = false;
    if (goal) {
      setTitle(goal.title);
      setDescription(goal.description);
      setTargetHours(String(Number((goal.targetMinutes / 60).toFixed(2))));
      setPeriod(goal.period);
      setDueDateISO(goal.dueDateISO);
    } else {
      setTitle('Complete 6 focused study hours this week');
      setDescription('Keep steady momentum across active subjects.');
      setTargetHours('6');
      setPeriod('weekly');
      setDueDateISO(formatISODate(7));
    }
    setErrors({});
  }, [open, goal]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    const next = validateGoalInput(title, targetHours, dueDateISO);
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    const hrs = Number(targetHours.trim());

    submittingRef.current = true;
    updateGoal(goal?.id ?? 'goal-1', {
      title: title.trim(),
      description: description.trim(),
      targetMinutes: Math.round(hrs * 60),
      period,
      dueDateISO: dueDateISO.trim(),
      subjectIds: state.subjects.map((s) => s.id),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={goal ? 'Edit study goal' : 'Set study goal'}
      subtitle="Dashboard progress and daily pace alerts recalculate immediately."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="goal-title" className="block text-xs font-semibold mb-1">
            Goal title <span className="text-coral-shape">*</span>
          </label>
          <input
            id="goal-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
            }}
            placeholder="e.g., Complete 8 focused hours this week"
            className={cn(
              'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container text-sm',
              errors.title ? 'border-coral-shape' : 'border-ink-navy dark:border-dark-outline-variant',
            )}
          />
          {errors.title && (
            <p className="mt-1 flex items-center gap-1 text-xs text-coral-shape" role="alert">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{errors.title}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="goal-hours" className="block text-xs font-semibold mb-1">
              Target hours <span className="text-coral-shape">*</span>
            </label>
            <input
              id="goal-hours"
              type="number"
              step="0.5"
              value={targetHours}
              onChange={(e) => {
                setTargetHours(e.target.value);
                if (errors.targetHours) setErrors((p) => ({ ...p, targetHours: undefined }));
              }}
              className={cn(
                'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container font-mono text-sm tabular-nums',
                errors.targetHours ? 'border-coral-shape' : 'border-ink-navy dark:border-dark-outline-variant',
              )}
            />
            {errors.targetHours && (
              <p className="mt-1 text-xs text-coral-shape" role="alert">
                {errors.targetHours}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="goal-due" className="block text-xs font-semibold mb-1">
              Target date <span className="text-coral-shape">*</span>
            </label>
            <input
              id="goal-due"
              type="date"
              value={dueDateISO}
              onChange={(e) => {
                setDueDateISO(e.target.value);
                if (errors.dueDateISO) setErrors((p) => ({ ...p, dueDateISO: undefined }));
              }}
              className={cn(
                'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container font-mono text-sm',
                errors.dueDateISO ? 'border-coral-shape' : 'border-ink-navy dark:border-dark-outline-variant',
              )}
            />
            {errors.dueDateISO && (
              <p className="mt-1 text-xs text-coral-shape" role="alert">
                {errors.dueDateISO}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="goal-period" className="block text-xs font-semibold mb-1">
              Cadence
            </label>
            <select
              id="goal-period"
              value={period}
              onChange={(e) => setPeriod(e.target.value as StudyGoal['period'])}
              className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="term">This term</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="goal-desc" className="block text-xs font-semibold mb-1">
            Description (optional)
          </label>
          <textarea
            id="goal-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Why does this target matter right now?"
            className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm resize-none"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-DEFAULT border-2 border-ink-navy text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-DEFAULT border-2 border-ink-navy bg-light-primary text-white text-sm font-semibold hover:bg-cobalt-shape btn-tactile"
          >
            Save goal
          </button>
        </div>
      </form>
    </Modal>
  );
}
