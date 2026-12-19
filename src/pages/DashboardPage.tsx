import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Pencil,
  Play,
  Plus,
  Target,
  Trash2,
} from 'lucide-react';
import { AddTaskModal } from '../components/shared/AddTaskModal';
import { ConfirmDeleteModal } from '../components/shared/ConfirmDeleteModal';
import { GoalModal } from '../components/shared/GoalModal';
import { LogSessionModal } from '../components/shared/LogSessionModal';
import { AnimatedNumber, AnimatedProgressBar } from '../components/shared/MotionPrimitives';
import { SmartAlertsStrip } from '../components/shared/SmartAlertsStrip';
import { useStudySprint } from '../context/StudySprintContext';
import { SUBJECT_COLOR_META, formatISODate } from '../data/seedData';
import type { StudyRecord } from '../types/studysprint';
import { cn } from '../utils/cn';
import {
  computeGoalPercent,
  computeWeakestSubjects,
  formatHoursClean,
  formatMinutesCompact,
  formatShortDate,
  formatWeekdayShort,
} from '../utils/formatters';

export function DashboardPage() {
  const {
    state,
    sortedStudyRecords,
    weeklyStudyRecords,
    weeklyStudyMinutes,
    studyStreakDays,
    smartAlerts,
    completedTaskCount,
    primaryGoal,
    toggleTask,
    deleteTask,
    deleteStudyRecord,
  } = useStudySprint();
  const navigate = useNavigate();

  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [logSessionOpen, setLogSessionOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<StudyRecord | null>(null);
  const [deletingRecord, setDeletingRecord] = useState<StudyRecord | null>(null);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [selectedBarIso, setSelectedBarIso] = useState<string | null>(null);

  const firstName = state.profile.name.split(' ')[0] ?? 'Student';
  const todayISO = formatISODate(0);
  const todayMinutes = useMemo(
    () =>
      sortedStudyRecords
        .filter((r) => r.dateISO === todayISO)
        .reduce((sum, r) => sum + r.durationMinutes, 0),
    [sortedStudyRecords, todayISO],
  );

  const goalPercent = primaryGoal
    ? computeGoalPercent(weeklyStudyMinutes, primaryGoal.targetMinutes)
    : 0;

  // Build 7-day study bar chart strictly from rolling 7-day records (today & previous 6 days)
  const weekBars = useMemo(() => {
    const bars = [];
    for (let i = -6; i <= 0; i++) {
      const iso = formatISODate(i);
      const minutes = weeklyStudyRecords
        .filter((r) => r.dateISO === iso)
        .reduce((s, r) => s + r.durationMinutes, 0);
      bars.push({
        iso,
        label: formatWeekdayShort(iso),
        minutes,
        isToday: i === 0,
      });
    }
    return bars;
  }, [weeklyStudyRecords]);

  const maxBar = Math.max(60, ...weekBars.map((b) => b.minutes));

  const subjectChartBars = useMemo(() => {
    const knownIds = new Set(state.subjects.map((s) => s.id));
    const rows: Array<{ sub: { id: string; name: string; color: keyof typeof SUBJECT_COLOR_META }; minutes: number }> =
      state.subjects.map((sub) => {
        const minutes = weeklyStudyRecords
          .filter((r) => r.subjectId === sub.id)
          .reduce((s, r) => s + r.durationMinutes, 0);
        return { sub, minutes };
      });
    const archivedMinutes = weeklyStudyRecords
      .filter((r) => !knownIds.has(r.subjectId))
      .reduce((s, r) => s + r.durationMinutes, 0);
    if (archivedMinutes > 0) {
      rows.push({
        sub: { id: '__archived__', name: 'Archived', color: 'cobalt' },
        minutes: archivedMinutes,
      });
    }
    const maxMins = Math.max(60, ...rows.map((r) => r.minutes));
    return rows.map((r) => ({
      ...r,
      widthPct: r.minutes > 0 ? Math.max(6, Math.round((r.minutes / maxMins) * 100)) : 0,
      sharePct: weeklyStudyMinutes > 0 ? Math.round((r.minutes / weeklyStudyMinutes) * 100) : 0,
    }));
  }, [state.subjects, weeklyStudyRecords, weeklyStudyMinutes]);

  const weakestSummary = useMemo(
    () => computeWeakestSubjects(state.subjects, sortedStudyRecords, todayISO),
    [state.subjects, sortedStudyRecords, todayISO],
  );

  const avgFocus = useMemo(() => {
    if (sortedStudyRecords.length === 0) return 0;
    return Math.round(
      sortedStudyRecords.reduce((s, r) => s + r.focusScore, 0) / sortedStudyRecords.length,
    );
  }, [sortedStudyRecords]);

  const openAddEntry = () => {
    setEditingRecord(null);
    setLogSessionOpen(true);
  };

  const openEditEntry = (record: StudyRecord) => {
    setEditingRecord(record);
    setLogSessionOpen(true);
  };

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Editorial Hero Greeting */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider mb-1.5">
            <span className="w-2 h-2 rounded-full bg-kelly-green" />
            <span>{state.profile.term} · Workspace Ready</span>
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-ink-navy dark:text-dark-on-surface">
            Good pace, {firstName}.
          </h1>
          <p className="text-sm md:text-base text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            {state.subjects.length} active subjects, {state.tasks.length - completedTaskCount} tasks left, and{' '}
            <span className="font-mono font-semibold text-ink-navy dark:text-dark-on-surface tabular-nums">
              {formatMinutesCompact(weeklyStudyMinutes)}
            </span>{' '}
            in the last 7 days ({sortedStudyRecords.length} saved record{sortedStudyRecords.length === 1 ? '' : 's'}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openAddEntry}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-3.5 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm font-semibold text-ink-navy dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high btn-tactile"
          >
            <Plus className="w-4 h-4" />
            <span>Add entry</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/focus')}
            className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-4 py-2 rounded-DEFAULT border-2 border-ink-navy bg-light-primary text-white text-sm font-semibold hover:bg-cobalt-shape btn-tactile"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start focus sprint</span>
          </button>
        </div>
      </section>

      {/* Top KPI Strip (Flat Geometric Contrast Blocks with Stagger & Rolling Numbers) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.02, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -3 }}
          className="bg-cobalt-shape text-white border-2 border-ink-navy rounded-md p-4 md:p-5 flex flex-col justify-between transition-shadow hover:shadow-[4px_4px_0px_#131B2E]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide opacity-90">
              Last 7 days
            </span>
            <Clock className="w-4 h-4 opacity-90" />
          </div>
          <div className="mt-3">
            <div className="font-mono text-2xl md:text-3xl font-bold tabular-nums">
              <AnimatedNumber
                value={weeklyStudyMinutes / 60}
                decimals={weeklyStudyMinutes % 60 === 0 ? 0 : (weeklyStudyMinutes * 10) % 60 === 0 ? 1 : 2}
                suffix=" hrs"
              />
            </div>
            <div className="text-xs opacity-85 mt-0.5 font-mono tabular-nums">
              {formatMinutesCompact(weeklyStudyMinutes)} · <AnimatedNumber value={todayMinutes} suffix="m today" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.07, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -3 }}
          className="bg-sun-yellow text-ink-navy border-2 border-ink-navy rounded-md p-4 md:p-5 flex flex-col justify-between transition-shadow hover:shadow-[4px_4px_0px_#131B2E]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide">
              Study streak
            </span>
            <Flame className="w-4 h-4" />
          </div>
          <div className="mt-3">
            <div className="font-mono text-2xl md:text-3xl font-bold tabular-nums">
              <AnimatedNumber
                value={studyStreakDays}
                suffix={studyStreakDays === 1 ? ' day' : ' days'}
              />
            </div>
            <div className="text-xs opacity-80 mt-0.5">Daily target: {state.profile.dailyTargetMinutes}m</div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -3 }}
          className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-4 md:p-5 flex flex-col justify-between contrast-card transition-shadow hover:shadow-[4px_4px_0px_#131B2E]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Tasks done
            </span>
            <CheckCircle2 className="w-4 h-4 text-kelly-green" />
          </div>
          <div className="mt-3">
            <div className="font-mono text-2xl md:text-3xl font-bold text-ink-navy dark:text-dark-on-surface tabular-nums">
              <AnimatedNumber value={completedTaskCount} /> / {state.tasks.length}
            </div>
            <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              {state.tasks.length - completedTaskCount} remaining
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.17, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -3 }}
          className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-4 md:p-5 flex flex-col justify-between contrast-card transition-shadow hover:shadow-[4px_4px_0px_#131B2E]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Avg focus
            </span>
            <Target className="w-4 h-4 text-coral-shape" />
          </div>
          <div className="mt-3">
            <div className="font-mono text-2xl md:text-3xl font-bold text-ink-navy dark:text-dark-on-surface tabular-nums">
              <AnimatedNumber value={avgFocus} suffix="%" />
            </div>
            <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 truncate">
              {weakestSummary.lowestAvg !== null
                ? weakestSummary.subjects.length > 1
                  ? `Tie (${weakestSummary.lowestAvg}/5): ${weakestSummary.subjects.map((s) => s.name).join(' & ')}`
                  : `Weakest: ${weakestSummary.subjects[0].name} (${weakestSummary.lowestAvg}/5)`
                : 'Rate confidence (1–5) to spot weak spot'}
            </div>
          </div>
        </motion.div>
      </section>

      {/* F6: Live Date-Aware Smart Alerts */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Smart alerts · live updates
          </h2>
          <Link
            to="/alerts"
            className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline inline-flex items-center gap-1"
          >
            <span>Open alerts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <SmartAlertsStrip
          alerts={smartAlerts.slice(0, 2)}
          compact
          onEditGoal={() => setGoalModalOpen(true)}
        />
      </section>

      {/* Main Bento Matrix */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
        {/* Weekly Rhythm Chart */}
        <div className="lg:col-span-7 bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-5 contrast-card">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-ink-navy dark:text-dark-on-surface">
                7-day study rhythm
              </h2>
              <div className="h-5 flex items-center">
                <AnimatePresence mode="wait">
                  {selectedBarIso ? (
                    (() => {
                      const activeBar = weekBars.find((b) => b.iso === selectedBarIso);
                      if (!activeBar) return null;
                      return (
                        <motion.span
                          key={activeBar.iso}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.14 }}
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-ink-navy text-white dark:bg-dark-primary dark:text-dark-on-primary text-[11px] font-mono font-semibold tabular-nums"
                        >
                          <span>{activeBar.label} · {formatShortDate(activeBar.iso)}</span>
                          <span className="opacity-60">•</span>
                          <span>{activeBar.minutes}m logged</span>
                        </motion.span>
                      );
                    })()
                  ) : (
                    <motion.p
                      key="default-subtitle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.14 }}
                      className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate"
                    >
                      <span className="sm:hidden">Tap any bar to inspect daily total</span>
                      <span className="hidden sm:inline">Minutes logged across your active subjects</span>
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline shrink-0"
            >
              <span>Full history &amp; charts</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 md:gap-3 items-end h-44 pt-4">
            {weekBars.map((bar, idx) => {
              const heightPct = bar.minutes > 0 ? Math.max(14, (bar.minutes / maxBar) * 100) : 6;
              const isSelected = selectedBarIso === bar.iso;
              return (
                <button
                  key={bar.iso}
                  type="button"
                  onClick={() => setSelectedBarIso((prev) => (prev === bar.iso ? null : bar.iso))}
                  onMouseEnter={() => setSelectedBarIso(bar.iso)}
                  onMouseLeave={() => setSelectedBarIso((prev) => (prev === bar.iso ? null : prev))}
                  aria-label={`${bar.label} ${formatShortDate(bar.iso)}: ${bar.minutes} minutes logged`}
                  aria-pressed={isSelected}
                  className="flex flex-col items-center h-full justify-end gap-2 group focus:outline-none rounded-sm active:scale-95 transition-transform"
                >
                  <span
                    className={cn(
                      'font-mono text-[11px] font-semibold tabular-nums transition-colors',
                      isSelected
                        ? 'text-ink-navy dark:text-dark-on-surface scale-110'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant',
                    )}
                  >
                    {bar.minutes > 0 ? `${bar.minutes}m` : '–'}
                  </span>
                  <div className="w-full flex-1 flex items-end justify-center">
                    <motion.div
                      initial={{ scaleY: 0, opacity: 0.4 }}
                      animate={{ scaleY: 1, opacity: 1 }}
                      whileHover={{ scaleX: 1.08 }}
                      whileTap={{ scaleY: 0.94 }}
                      transition={{
                        duration: 0.42,
                        delay: idx * 0.045,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      style={{ height: `${heightPct}%`, transformOrigin: 'bottom center' }}
                      className={cn(
                        'w-full max-w-[44px] rounded-t-sm border-2 border-ink-navy dark:border-dark-outline-variant transition-shadow',
                        bar.isToday
                          ? 'bg-cobalt-shape'
                          : bar.minutes > 0
                            ? 'bg-sun-yellow'
                            : 'bg-light-surface-container dark:bg-dark-surface-container border-dashed border-ink-navy/30',
                        isSelected && 'ring-2 ring-offset-2 ring-ink-navy dark:ring-dark-primary',
                      )}
                    />
                  </div>
                  <span
                    className={cn(
                      'text-xs font-semibold transition-colors',
                      isSelected
                        ? 'text-ink-navy dark:text-dark-on-surface underline underline-offset-2'
                        : bar.isToday
                          ? 'text-cobalt-shape dark:text-dark-primary'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant',
                    )}
                  >
                    {bar.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Rolling 7-day study time per subject chart */}
          <div className="mt-5 pt-4 border-t border-ink-navy/15 dark:border-dark-outline-variant space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Study time per subject (last 7 days)
              </h3>
              <span className="text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {formatHoursClean(weeklyStudyMinutes)}h total
              </span>
            </div>
            <div className="space-y-2">
              {subjectChartBars.map(({ sub, minutes, widthPct, sharePct }) => {
                const meta = SUBJECT_COLOR_META[sub.color];
                return (
                  <div key={sub.id} className="flex items-center gap-2.5">
                    <span className="w-16 sm:w-20 text-xs font-semibold text-ink-navy dark:text-dark-on-surface truncate shrink-0">
                      {sub.name}
                    </span>
                    <div className="flex-1 h-2.5 rounded-full border border-ink-navy/40 bg-light-surface-container dark:bg-dark-surface overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        style={{ width: `${widthPct}%`, transformOrigin: 'left center' }}
                        className={cn('h-full', meta.bg)}
                      />
                    </div>
                    <span className="w-20 text-right font-mono text-[11px] font-semibold text-ink-navy dark:text-dark-on-surface tabular-nums shrink-0">
                      {formatMinutesCompact(minutes)} ({sharePct}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* F5: Editable Active Goal Card */}
        <div className="lg:col-span-5 bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-5 flex flex-col justify-between contrast-card">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-kelly-green text-white text-[11px] font-semibold border border-ink-navy">
                <Target className="w-3 h-3" />
                Active goal
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Due {primaryGoal ? formatShortDate(primaryGoal.dueDateISO) : '–'}
                </span>
                <button
                  type="button"
                  onClick={() => setGoalModalOpen(true)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border border-ink-navy/40 dark:border-dark-outline text-[11px] font-semibold hover:bg-ink-navy hover:text-white transition-colors"
                >
                  <Pencil className="w-3 h-3" />
                  <span>{primaryGoal ? 'Edit' : 'Set goal'}</span>
                </button>
              </div>
            </div>

            {primaryGoal ? (
              <>
                <h2 className="font-display text-xl font-bold text-ink-navy dark:text-dark-on-surface leading-snug">
                  {primaryGoal.title}
                </h2>
                {primaryGoal.description && (
                  <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1.5">
                    {primaryGoal.description}
                  </p>
                )}

                <div className="mt-5">
                  <div className="flex items-baseline justify-between mb-1.5">
                    <span className="font-mono text-2xl font-bold text-ink-navy dark:text-dark-on-surface tabular-nums">
                      <AnimatedNumber
                        value={goalPercent}
                        decimals={goalPercent % 1 === 0 ? 0 : 1}
                        suffix="%"
                      />
                    </span>
                    <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {formatHoursClean(weeklyStudyMinutes)} /{' '}
                      {formatHoursClean(primaryGoal.targetMinutes)} hrs
                    </span>
                  </div>
                  <AnimatedProgressBar percent={goalPercent} />
                </div>
              </>
            ) : (
              <p className="text-sm text-light-on-surface-variant">No active goal yet.</p>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-ink-navy/15 dark:border-dark-outline-variant flex items-center justify-between gap-2">
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {primaryGoal
                ? weeklyStudyMinutes >= primaryGoal.targetMinutes
                  ? 'Goal achieved!'
                  : `${formatHoursClean(Math.max(0, primaryGoal.targetMinutes - weeklyStudyMinutes))} ${Math.max(0, primaryGoal.targetMinutes - weeklyStudyMinutes) === 60 ? 'hour' : 'hours'} remaining`
                : 'Set a goal to track pace'}
            </span>
            <Link
              to="/focus"
              className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline inline-flex items-center gap-1"
            >
              <span>Run block</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom Row: Sprint Tasks, Active Subjects & Newest-First Recent Study Records */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
        {/* Tasks List */}
        <div className="lg:col-span-4 bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-5 contrast-card">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-lg font-bold text-ink-navy dark:text-dark-on-surface">
              Sprint tasks
            </h2>
            <button
              type="button"
              onClick={() => setAddTaskOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-DEFAULT border border-ink-navy dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container text-xs font-semibold text-ink-navy dark:text-dark-on-surface hover:bg-ink-navy hover:text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {state.tasks.length === 0 ? (
              <div className="text-center py-6 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No tasks on your sprint list. Click <strong>Add</strong> to create one.
              </div>
            ) : state.tasks.map((task) => {
              const sub = state.subjects.find((s) => s.id === task.subjectId);
              const meta = sub ? SUBJECT_COLOR_META[sub.color] : SUBJECT_COLOR_META.cobalt;
              return (
                <div
                  key={task.id}
                  className={cn(
                    'flex items-start gap-3 p-3 rounded-DEFAULT border-2 border-ink-navy/20 dark:border-dark-outline-variant transition-colors',
                    task.completed
                      ? 'bg-light-surface-container-low dark:bg-dark-surface-container opacity-75'
                      : 'bg-white dark:bg-dark-surface-container-lowest hover:border-ink-navy dark:hover:border-dark-primary',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label={task.completed ? 'Mark task incomplete' : 'Mark task complete'}
                    className="p-2.5 -m-2.5 sm:p-0 sm:m-0 mt-0.5 flex items-center justify-center shrink-0 active:scale-90 transition-transform"
                  >
                    <span
                      className={cn(
                        'w-5 h-5 rounded-sm border-2 border-ink-navy flex items-center justify-center transition-colors',
                        task.completed ? 'bg-kelly-green text-white' : 'bg-white dark:bg-dark-surface',
                      )}
                    >
                      {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                  </button>

                  <div className="flex-1 min-w-0">
                    <div
                      className={cn(
                        'text-sm font-semibold text-ink-navy dark:text-dark-on-surface leading-snug',
                        task.completed && 'line-through',
                      )}
                    >
                      {task.title}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px]">
                      {sub && (
                        <span
                          className={cn(
                            'px-1.5 py-0.5 rounded-sm font-mono font-semibold border border-ink-navy/20',
                            meta.softBg,
                            meta.badgeText,
                          )}
                        >
                          {sub.code}
                        </span>
                      )}
                      <span className="font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {task.estimatedMinutes}m
                      </span>
                      <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        · {task.dueLabel}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    aria-label="Delete task"
                    className="min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 sm:p-1 -mr-1.5 sm:mr-0 text-light-on-surface-variant hover:text-coral-shape transition-all active:scale-90"
                  >
                    <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Subjects (2) */}
        <div className="lg:col-span-4 bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-5 contrast-card">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-lg font-bold text-ink-navy dark:text-dark-on-surface">
              Active subjects
            </h2>
            <Link
              to="/profile"
              className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline"
            >
              Manage
            </Link>
          </div>

          <div className="space-y-3">
            {state.subjects.map((sub) => {
              const meta = SUBJECT_COLOR_META[sub.color];
              const subMinutes = weeklyStudyRecords
                .filter((r) => r.subjectId === sub.id)
                .reduce((s, r) => s + r.durationMinutes, 0);
              const targetMinutes = Math.max(1, sub.targetHoursPerWeek * 60);
              const livePct = Math.min(100, Math.round((subMinutes / targetMinutes) * 100));
              return (
                <div
                  key={sub.id}
                  className="p-4 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container card-interactive"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={cn(
                          'inline-block px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold border border-ink-navy',
                          meta.bg,
                          meta.text,
                        )}
                      >
                        {sub.code}
                      </span>
                      <h3 className="font-display text-base font-bold text-ink-navy dark:text-dark-on-surface mt-2">
                        {sub.name}
                      </h3>
                      <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {sub.instructor} · {sub.room}
                      </p>
                    </div>
                    <span className="font-mono text-sm font-bold text-ink-navy dark:text-dark-on-surface tabular-nums">
                      {livePct}%
                    </span>
                  </div>

                  <div className="h-2 rounded-full border border-ink-navy bg-white dark:bg-dark-surface mt-3 overflow-hidden">
                    <div className={cn('h-full transition-all duration-300', meta.bg)} style={{ width: `${livePct}%` }} />
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2 tabular-nums">
                    <span>{formatMinutesCompact(subMinutes)} logged</span>
                    <span>Target {sub.targetHoursPerWeek}h/wk</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Study Records (Newest First with Edit & Delete) */}
        <div className="lg:col-span-4 bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-5 contrast-card">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-lg font-bold text-ink-navy dark:text-dark-on-surface">
              Recent history
            </h2>
            <div className="flex items-center gap-2">
              <Link
                to="/analytics"
                className="text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline"
              >
                All ({sortedStudyRecords.length})
              </Link>
              <Link
                to="/calendar"
                className="p-1 text-light-on-surface-variant hover:text-ink-navy dark:hover:text-dark-on-surface"
                title="Open calendar"
              >
                <Calendar className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {sortedStudyRecords.length === 0 ? (
            <div className="text-center py-6 text-xs text-light-on-surface-variant">
              No saved records yet. Click <strong>Add entry</strong> to log your first session.
            </div>
          ) : (
            <div className="space-y-2.5">
              <AnimatePresence mode="popLayout">
                {sortedStudyRecords.slice(0, 4).map((rec) => {
                  const sub = state.subjects.find((s) => s.id === rec.subjectId);
                  const meta = sub ? SUBJECT_COLOR_META[sub.color] : SUBJECT_COLOR_META.cobalt;
                  return (
                    <motion.div
                      key={rec.id}
                      layout
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -16, scale: 0.96 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="p-3 rounded-DEFAULT border border-ink-navy/20 dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className={cn('text-[11px] font-mono font-bold', meta.badgeText)}>
                          {sub?.code ?? 'STUDY'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-semibold text-ink-navy dark:text-dark-on-surface tabular-nums">
                            {rec.durationMinutes}m
                          </span>
                          <button
                            type="button"
                            onClick={() => openEditEntry(rec)}
                            aria-label={`Edit ${rec.topic}`}
                            className="min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 sm:p-1 text-light-on-surface-variant hover:text-cobalt-shape active:scale-90 transition-transform"
                          >
                            <Pencil className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingRecord(rec)}
                            aria-label={`Delete ${rec.topic}`}
                            className="min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 sm:p-1 text-light-on-surface-variant hover:text-coral-shape active:scale-90 transition-transform"
                          >
                            <Trash2 className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                          </button>
                        </div>
                      </div>
                      <div className="text-xs font-semibold text-ink-navy dark:text-dark-on-surface leading-snug">
                        {rec.topic}
                      </div>
                      <div className="text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                        {formatShortDate(rec.dateISO)} · {rec.mode} · {rec.focusScore}% focus
                        {rec.confidence ? ` · ${rec.confidence}/5 conf` : ''}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      <AddTaskModal open={addTaskOpen} onClose={() => setAddTaskOpen(false)} />
      <LogSessionModal
        open={logSessionOpen}
        onClose={() => {
          setLogSessionOpen(false);
          setEditingRecord(null);
        }}
        editingRecord={editingRecord}
      />
      <GoalModal
        open={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        goal={primaryGoal}
      />
      <ConfirmDeleteModal
        open={Boolean(deletingRecord)}
        onClose={() => setDeletingRecord(null)}
        onConfirm={() => {
          if (deletingRecord) deleteStudyRecord(deletingRecord.id);
        }}
        itemLabel={deletingRecord ? `${deletingRecord.topic} (${deletingRecord.durationMinutes}m)` : ''}
      />
    </div>
  );
}
