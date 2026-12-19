import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Flag,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { Modal } from '../components/shared/Modal';
import { SegmentedControl } from '../components/shared/SegmentedControl';
import { useStudySprint } from '../context/StudySprintContext';
import { SUBJECT_COLOR_META, formatISODate } from '../data/seedData';
import { cn } from '../utils/cn';
import { formatMMSS, formatStopwatch } from '../utils/formatters';

type TimerMode = 'pomodoro' | 'stopwatch' | 'break';

const POMODORO_PRESETS = [25, 45, 60];
const BREAK_PRESETS = [5, 10, 15];

interface LapEntry {
  id: string;
  label: string;
  elapsed: number;
}

export function FocusPage() {
  const {
    state,
    sortedStudyRecords,
    addStudyRecord,
    toggleSubjectObjective,
    addSubjectObjective,
    deleteSubjectObjective,
  } = useStudySprint();

  const [mode, setMode] = useState<TimerMode>('pomodoro');
  const [subjectId, setSubjectId] = useState(state.subjects[0]?.id ?? 'cs301');
  const [pomodoroMinutes, setPomodoroMinutes] = useState(state.settings.pomodoroMinutes || 25);
  const [breakMinutes, setBreakMinutes] = useState(state.settings.shortBreakMinutes || 5);
  const [remainingSeconds, setRemainingSeconds] = useState(pomodoroMinutes * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState<LapEntry[]>([]);
  const [newObjText, setNewObjText] = useState('');
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [summaryNotes, setSummaryNotes] = useState('');
  const [summaryConfidence, setSummaryConfidence] = useState<string>('');
  const [summaryFocusScore, setSummaryFocusScore] = useState<string>('');
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [actualElapsedSeconds, setActualElapsedSeconds] = useState(0);

  const startedAtRef = useRef<number | null>(null);
  const accumulatedSecondsRef = useRef<number>(0);

  const activeSubject =
    state.subjects.find((s) => s.id === subjectId) ?? state.subjects[0];
  const colorMeta = activeSubject
    ? SUBJECT_COLOR_META[activeSubject.color]
    : SUBJECT_COLOR_META.cobalt;

  const getLiveElapsedSeconds = () => {
    const runningDelta =
      startedAtRef.current !== null ? Math.floor((Date.now() - startedAtRef.current) / 1000) : 0;
    return Math.max(0, accumulatedSecondsRef.current + runningDelta);
  };

  useEffect(() => {
    if (!isRunning) {
      if (startedAtRef.current !== null) {
        accumulatedSecondsRef.current += Math.floor((Date.now() - startedAtRef.current) / 1000);
        startedAtRef.current = null;
        setActualElapsedSeconds(accumulatedSecondsRef.current);
      }
      return;
    }

    if (startedAtRef.current === null) {
      startedAtRef.current = Date.now();
    }

    const totalForCountdown = (mode === 'break' ? breakMinutes : pomodoroMinutes) * 60;
    const syncTick = () => {
      const liveElapsed = getLiveElapsedSeconds();
      setActualElapsedSeconds(liveElapsed);
      if (mode === 'stopwatch') {
        setElapsedSeconds(liveElapsed);
      } else {
        const nextRem = Math.max(0, totalForCountdown - liveElapsed);
        setRemainingSeconds(nextRem);
        if (nextRem <= 0) {
          accumulatedSecondsRef.current = totalForCountdown;
          startedAtRef.current = null;
          setActualElapsedSeconds(totalForCountdown);
          setIsRunning(false);
          if (mode === 'pomodoro') {
            setSummaryError(null);
            setSummaryOpen(true);
          }
        }
      }
    };

    syncTick();
    const id = window.setInterval(syncTick, 250);
    return () => window.clearInterval(id);
  }, [isRunning, mode, breakMinutes, pomodoroMinutes]);

  const resetTrackingRefs = () => {
    startedAtRef.current = null;
    accumulatedSecondsRef.current = 0;
    setActualElapsedSeconds(0);
  };

  const handleModeChange = (next: TimerMode) => {
    setIsRunning(false);
    resetTrackingRefs();
    setMode(next);
    if (next === 'pomodoro') setRemainingSeconds(pomodoroMinutes * 60);
    if (next === 'break') setRemainingSeconds(breakMinutes * 60);
    if (next === 'stopwatch') setElapsedSeconds(0);
  };

  const handleReset = () => {
    setIsRunning(false);
    resetTrackingRefs();
    if (mode === 'stopwatch') {
      setElapsedSeconds(0);
      setLaps([]);
    } else if (mode === 'pomodoro') {
      setRemainingSeconds(pomodoroMinutes * 60);
    } else {
      setRemainingSeconds(breakMinutes * 60);
    }
  };

  const handleAddLap = () => {
    setLaps((prev) => [
      {
        id: `lap-${Date.now()}`,
        label: `Checkpoint ${prev.length + 1}`,
        elapsed: getLiveElapsedSeconds(),
      },
      ...prev,
    ]);
  };

  const handleAddObjective = (e: FormEvent) => {
    e.preventDefault();
    if (!activeSubject || !newObjText.trim()) return;
    addSubjectObjective(activeSubject.id, newObjText.trim());
    setNewObjText('');
  };

  const loggedSecondsForSummary = actualElapsedSeconds;
  const loggedMinutesForSummary = Math.floor(loggedSecondsForSummary / 60);

  const handleSaveSession = () => {
    if (!activeSubject) return;
    if (loggedSecondsForSummary < 60) {
      setSummaryError('Study at least 1 full minute before logging this session.');
      return;
    }
    const parsedFocus = Number(summaryFocusScore.trim());
    if (!summaryFocusScore.trim() || !Number.isInteger(parsedFocus) || parsedFocus < 1 || parsedFocus > 100) {
      setSummaryError('Enter your honest focus rating as a whole number from 1 to 100.');
      return;
    }
    const parsedConf = Number(summaryConfidence.trim());
    if (!summaryConfidence.trim() || !Number.isInteger(parsedConf) || parsedConf < 1 || parsedConf > 5) {
      setSummaryError('Select your confidence rating from 1 to 5.');
      return;
    }

    addStudyRecord({
      subjectId: activeSubject.id,
      topic:
        activeSubject.objectives.find((o) => !o.done)?.text ??
        `${activeSubject.code} focus sprint`,
      dateISO: formatISODate(0),
      durationMinutes: loggedMinutesForSummary,
      mode: mode === 'stopwatch' ? 'stopwatch' : 'pomodoro',
      focusScore: parsedFocus,
      confidence: parsedConf as 1 | 2 | 3 | 4 | 5,
      notes: summaryNotes.trim() || undefined,
    });
    setSummaryNotes('');
    setSummaryConfidence('');
    setSummaryFocusScore('');
    setSummaryError(null);
    setSummaryOpen(false);
    handleReset();
  };

  const totalPresetSeconds = (mode === 'break' ? breakMinutes : pomodoroMinutes) * 60;
  const progressPct =
    mode === 'stopwatch'
      ? Math.min(100, (elapsedSeconds / 3600) * 100)
      : Math.min(100, ((totalPresetSeconds - remainingSeconds) / Math.max(1, totalPresetSeconds)) * 100);

  return (
    <div className="space-y-6 animate-page-enter">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Study Session · Pomodoro / Stopwatch / Break
          </span>
          <h1 className="font-display text-3xl font-bold text-ink-navy dark:text-dark-on-surface mt-0.5">
            Stay locked in
          </h1>
        </div>

        <SegmentedControl<TimerMode>
          value={mode}
          onChange={handleModeChange}
          options={[
            { value: 'pomodoro', label: 'Pomodoro' },
            { value: 'stopwatch', label: 'Stopwatch' },
            { value: 'break', label: 'Break' },
          ]}
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Main Timer Stage with Breathing Running State */}
        <motion.div
          animate={
            isRunning
              ? { boxShadow: ['0 0 0 0px rgba(29,78,216,0.22)', '0 0 0 6px rgba(29,78,216,0.06)', '0 0 0 0px rgba(29,78,216,0.22)'] }
              : { boxShadow: '0 0 0 0px rgba(29,78,216,0)' }
          }
          transition={isRunning ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
          className={cn(
            'lg:col-span-8 border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-6 md:p-10 flex flex-col items-center text-center justify-between min-h-[430px] contrast-card',
            mode === 'break'
              ? 'bg-sun-yellow text-ink-navy'
              : 'bg-white dark:bg-dark-surface-container-low text-ink-navy dark:text-dark-on-surface',
          )}
        >
          {/* Subject Picker */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {state.subjects.map((sub) => {
              const active = sub.id === activeSubject?.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSubjectId(sub.id)}
                  className={cn(
                    'px-3 py-1 rounded-full text-xs font-mono font-bold border-2 transition-colors',
                    active
                      ? 'bg-ink-navy text-white border-ink-navy'
                      : 'bg-white/90 dark:bg-dark-surface-container text-ink-navy dark:text-dark-on-surface border-ink-navy/30 hover:border-ink-navy',
                  )}
                >
                  {sub.code}
                </button>
              );
            })}
          </div>

          {/* Clock Display */}
          <div className="my-6 w-full max-w-md">
            <div className="inline-flex items-center gap-2 mb-3 text-xs font-mono font-semibold uppercase tracking-widest opacity-80">
              {isRunning && (
                <span className="w-2 h-2 rounded-full bg-coral-shape animate-live-tick" />
              )}
              <span>
                {mode === 'pomodoro'
                  ? 'Focus sprint'
                  : mode === 'stopwatch'
                    ? 'Open stopwatch'
                    : 'Recovery break'}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.96 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                  'font-mono font-bold tracking-tight tabular-nums leading-none',
                  mode === 'stopwatch'
                    ? 'text-[2.6rem] sm:text-7xl md:text-8xl'
                    : 'text-6xl sm:text-7xl md:text-8xl',
                )}
              >
                {mode === 'stopwatch'
                  ? formatStopwatch(elapsedSeconds)
                  : formatMMSS(remainingSeconds)}
              </motion.div>
            </AnimatePresence>

            {/* Flat Editorial Progress Rail */}
            <div className="h-3 rounded-full border-2 border-ink-navy bg-light-surface-container dark:bg-dark-surface mt-6 overflow-hidden">
              <div
                className={cn(
                  'h-full transition-all duration-300',
                  mode === 'break' ? 'bg-ink-navy' : colorMeta.bg,
                )}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Presets */}
            {mode !== 'stopwatch' && (
              <div className="flex items-center justify-center gap-2 mt-5">
                {(mode === 'break' ? BREAK_PRESETS : POMODORO_PRESETS).map((mins) => {
                  const selected =
                    mode === 'break' ? breakMinutes === mins : pomodoroMinutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => {
                        setIsRunning(false);
                        resetTrackingRefs();
                        if (mode === 'break') {
                          setBreakMinutes(mins);
                          setRemainingSeconds(mins * 60);
                        } else {
                          setPomodoroMinutes(mins);
                          setRemainingSeconds(mins * 60);
                        }
                      }}
                      className={cn(
                        'px-3 py-1 rounded-DEFAULT font-mono text-xs font-bold border-2 transition-colors tabular-nums',
                        selected
                          ? 'bg-ink-navy text-white border-ink-navy'
                          : 'bg-white/80 dark:bg-dark-surface-container text-ink-navy dark:text-dark-on-surface border-ink-navy/30 hover:border-ink-navy',
                      )}
                    >
                      {mins}m
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Primary Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2.5 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-ink-navy dark:text-dark-on-surface text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-light-surface-container"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>

            <motion.button
              whileTap={{ scale: 0.94 }}
              whileHover={{ y: -1 }}
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="px-7 py-2.5 rounded-DEFAULT border-2 border-ink-navy bg-light-primary text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-cobalt-shape"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              <span>{isRunning ? 'Pause' : 'Start timer'}</span>
            </motion.button>

            {mode === 'stopwatch' ? (
              <motion.button
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={handleAddLap}
                className="px-4 py-2.5 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-ink-navy dark:text-dark-on-surface text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <Flag className="w-4 h-4" />
                <span>Checkpoint</span>
              </motion.button>
            ) : null}

            {mode !== 'break' && (
              <motion.button
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={() => {
                  const snapshot = getLiveElapsedSeconds();
                  setIsRunning(false);
                  accumulatedSecondsRef.current = snapshot;
                  startedAtRef.current = null;
                  setActualElapsedSeconds(snapshot);
                  setSummaryError(null);
                  setSummaryOpen(true);
                }}
                className="px-4 py-2.5 rounded-DEFAULT border-2 border-ink-navy bg-kelly-green text-white text-sm font-semibold inline-flex items-center gap-1.5 hover:opacity-90"
              >
                <Check className="w-4 h-4" />
                <span>Finish &amp; log</span>
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Companion Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          {/* Subject Objectives */}
          <div className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-5 contrast-card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-base font-bold text-ink-navy dark:text-dark-on-surface">
                {activeSubject?.code ?? 'Session'} objectives
              </h2>
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {activeSubject?.objectives.filter((o) => o.done).length ?? 0}/
                {activeSubject?.objectives.length ?? 0}
              </span>
            </div>

            <div className="space-y-2 mb-3">
              {activeSubject?.objectives.map((obj) => (
                <div
                  key={obj.id}
                  className="flex items-center gap-2.5 p-2.5 rounded-DEFAULT border border-ink-navy/20 dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container"
                >
                  <button
                    type="button"
                    onClick={() => toggleSubjectObjective(activeSubject.id, obj.id)}
                    className={cn(
                      'w-4 h-4 rounded-sm border border-ink-navy flex items-center justify-center shrink-0',
                      obj.done ? 'bg-kelly-green text-white' : 'bg-white',
                    )}
                  >
                    {obj.done && <Check className="w-3 h-3 stroke-[3]" />}
                  </button>
                  <span
                    className={cn(
                      'text-xs font-medium flex-1 text-ink-navy dark:text-dark-on-surface',
                      obj.done && 'line-through opacity-60',
                    )}
                  >
                    {obj.text}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteSubjectObjective(activeSubject.id, obj.id)}
                    className="text-light-on-surface-variant hover:text-coral-shape"
                    aria-label="Remove objective"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddObjective} className="flex gap-2">
              <input
                type="text"
                value={newObjText}
                onChange={(e) => setNewObjText(e.target.value)}
                placeholder="Add session objective..."
                className="flex-1 min-w-0 px-3 py-1.5 rounded-DEFAULT border-2 border-ink-navy/40 dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-xs"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 rounded-DEFAULT border-2 border-ink-navy bg-ink-navy text-white text-xs font-bold"
                aria-label="Add objective"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

          {/* Stopwatch Checkpoints OR Recent History */}
          {mode === 'stopwatch' && laps.length > 0 ? (
            <div className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-5 contrast-card">
              <h2 className="font-display text-base font-bold text-ink-navy dark:text-dark-on-surface mb-3">
                Checkpoints
              </h2>
              <div className="space-y-2">
                {laps.map((lap) => (
                  <div
                    key={lap.id}
                    className="flex items-center justify-between text-xs font-mono px-3 py-2 rounded-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-ink-navy/15"
                  >
                    <span>{lap.label}</span>
                    <span className="font-bold tabular-nums">{formatStopwatch(lap.elapsed)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-5 contrast-card">
              <h2 className="font-display text-base font-bold text-ink-navy dark:text-dark-on-surface mb-3">
                Session history ({sortedStudyRecords.length})
              </h2>
              <div className="space-y-2">
                {sortedStudyRecords.slice(0, 4).map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between gap-2 text-xs p-2.5 rounded-DEFAULT border border-ink-navy/15 dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container"
                  >
                    <span className="font-semibold text-ink-navy dark:text-dark-on-surface truncate">
                      {rec.topic}
                    </span>
                    <span className="font-mono font-bold shrink-0 tabular-nums">
                      {rec.durationMinutes}m
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <Modal
        open={summaryOpen}
        onClose={() => setSummaryOpen(false)}
        title="Wrap up focus sprint"
        subtitle={`Save this session under ${activeSubject?.code ?? 'your subject'}.`}
      >
        <div className="space-y-4">
          <div className="p-3.5 rounded-DEFAULT bg-light-surface-container dark:bg-dark-surface-container border border-ink-navy/20 text-sm">
            Actual elapsed time:{' '}
            <strong className="font-mono tabular-nums">
              {formatMMSS(loggedSecondsForSummary)} ({loggedMinutesForSummary} min)
            </strong>
            {loggedSecondsForSummary < 60 && (
              <p className="text-xs text-coral-shape mt-1">
                Less than 1 minute recorded — keep going before logging.
              </p>
            )}
          </div>
          {summaryError && (
            <p className="text-xs font-medium text-coral-shape" role="alert">
              {summaryError}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="focus-rating" className="block text-xs font-semibold mb-1">
                Focus rating (1–100) <span className="text-coral-shape">*</span>
              </label>
              <input
                id="focus-rating"
                type="number"
                inputMode="numeric"
                min={1}
                max={100}
                value={summaryFocusScore}
                onChange={(e) => {
                  setSummaryFocusScore(e.target.value);
                  if (summaryError) setSummaryError(null);
                }}
                placeholder="e.g., 85"
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container font-mono text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="focus-confidence" className="block text-xs font-semibold mb-1">
                Confidence (1–5) <span className="text-coral-shape">*</span>
              </label>
              <select
                id="focus-confidence"
                value={summaryConfidence}
                onChange={(e) => {
                  setSummaryConfidence(e.target.value);
                  if (summaryError) setSummaryError(null);
                }}
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm"
              >
                <option value="">Select confidence (1–5)</option>
                <option value="1">1 / 5 — Needs review</option>
                <option value="2">2 / 5 — Shaky</option>
                <option value="3">3 / 5 — Moderate</option>
                <option value="4">4 / 5 — Solid</option>
                <option value="5">5 / 5 — Mastered</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Reflection notes (optional)</label>
            <textarea
              rows={3}
              value={summaryNotes}
              onChange={(e) => setSummaryNotes(e.target.value)}
              placeholder="What clicked? What should come next?"
              className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm resize-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSummaryOpen(false)}
              className="px-4 py-2 rounded-DEFAULT border-2 border-ink-navy text-sm font-semibold"
            >
              Keep going
            </button>
            <button
              type="button"
              onClick={handleSaveSession}
              className="px-4 py-2 rounded-DEFAULT border-2 border-ink-navy bg-kelly-green text-white text-sm font-semibold"
            >
              Log to StudySprint
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
