import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { ConfirmDeleteModal } from '../components/shared/ConfirmDeleteModal';
import { GoalModal } from '../components/shared/GoalModal';
import { LogSessionModal } from '../components/shared/LogSessionModal';
import { AnimatedNumber, AnimatedProgressBar } from '../components/shared/MotionPrimitives';
import { SegmentedControl } from '../components/shared/SegmentedControl';
import { useStudySprint } from '../context/StudySprintContext';
import { SUBJECT_COLOR_META, formatISODate } from '../data/seedData';
import type { StudyRecord } from '../types/studysprint';
import { cn } from '../utils/cn';
import { filterStudyRecords } from '../utils/filters';
import {
  computeGoalPercent,
  formatHoursClean,
  formatHoursDecimal,
  formatMinutesCompact,
  formatShortDate,
  formatWeekdayShort,
} from '../utils/formatters';

export function AnalyticsPage() {
  const {
    state,
    sortedStudyRecords,
    weeklyStudyMinutes,
    completedTaskCount,
    primaryGoal,
    deleteStudyRecord,
  } = useStudySprint();

  const [range, setRange] = useState<'7d' | '30d'>('7d');
  const [subjectFilter, setSubjectFilter] = useState<'all' | string>('all');
  const [modeFilter, setModeFilter] = useState<'all' | StudyRecord['mode']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [logOpen, setLogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<StudyRecord | null>(null);
  const [deletingRecord, setDeletingRecord] = useState<StudyRecord | null>(null);
  const [goalOpen, setGoalOpen] = useState(false);
  const [selectedBarIso, setSelectedBarIso] = useState<string | null>(null);

  const hasActiveFilters =
    subjectFilter !== 'all' ||
    modeFilter !== 'all' ||
    searchQuery.trim() !== '' ||
    dateFrom !== '' ||
    dateTo !== '';

  const clearFilters = () => {
    setSubjectFilter('all');
    setModeFilter('all');
    setSearchQuery('');
    setDateFrom('');
    setDateTo('');
  };

  const applyDatePreset = (preset: 'all' | '7d' | '30d') => {
    if (preset === 'all') {
      setDateFrom('');
      setDateTo('');
      return;
    }
    const days = preset === '7d' ? 6 : 29;
    setDateFrom(formatISODate(-days));
    setDateTo(formatISODate(0));
  };

  // F4: Combined category, mode, date-range, and search filtering on newest-first records (F2)
  const filteredRecords = useMemo(
    () =>
      filterStudyRecords(sortedStudyRecords, state.subjects, {
        subjectId: subjectFilter,
        mode: modeFilter,
        searchQuery,
        dateFrom,
        dateTo,
      }),
    [sortedStudyRecords, state.subjects, subjectFilter, modeFilter, searchQuery, dateFrom, dateTo],
  );

  const filteredMinutes = useMemo(
    () => filteredRecords.reduce((s, r) => s + r.durationMinutes, 0),
    [filteredRecords],
  );

  const avgFocus = useMemo(() => {
    if (filteredRecords.length === 0) return 0;
    return Math.round(
      filteredRecords.reduce((s, r) => s + r.focusScore, 0) / filteredRecords.length,
    );
  }, [filteredRecords]);

  const subjectBreakdown = useMemo(() => {
    return state.subjects.map((sub) => {
      const mins = filteredRecords
        .filter((r) => r.subjectId === sub.id)
        .reduce((s, r) => s + r.durationMinutes, 0);
      const share = filteredMinutes > 0 ? Math.round((mins / filteredMinutes) * 100) : 0;
      const targetMins = sub.targetHoursPerWeek * 60;
      const pace = Math.min(100, Math.round((mins / Math.max(1, targetMins)) * 100));
      return { sub, mins, share, targetMins, pace };
    });
  }, [state.subjects, filteredRecords, filteredMinutes]);

  const dailyBars = useMemo(() => {
    const days = range === '7d' ? 7 : 14;
    const out = [];
    for (let i = -(days - 1); i <= 0; i++) {
      const iso = formatISODate(i);
      const mins = filteredRecords
        .filter((r) => r.dateISO === iso)
        .reduce((s, r) => s + r.durationMinutes, 0);
      out.push({ iso, label: range === '7d' ? formatWeekdayShort(iso) : iso.slice(-2), mins });
    }
    return out;
  }, [range, filteredRecords]);

  const maxDaily = Math.max(60, ...dailyBars.map((d) => d.mins));
  const goalPct = primaryGoal
    ? computeGoalPercent(weeklyStudyMinutes, primaryGoal.targetMinutes)
    : 0;
  const invertedDateRange = Boolean(dateFrom && dateTo && dateFrom > dateTo);

  return (
    <div className="space-y-6 animate-page-enter">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Saved History &amp; Analytics
          </span>
          <h1 className="font-display text-3xl font-bold text-ink-navy dark:text-dark-on-surface mt-0.5">
            Your study pacing
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl<'7d' | '30d'>
            value={range}
            onChange={setRange}
            options={[
              { value: '7d', label: '7 days' },
              { value: '30d', label: '14 days' },
            ]}
          />
          <button
            type="button"
            onClick={() => setGoalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm font-semibold"
          >
            <Target className="w-4 h-4 text-kelly-green" />
            <span>Edit goal</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingRecord(null);
              setLogOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT border-2 border-ink-navy bg-light-primary text-white text-sm font-semibold hover:bg-cobalt-shape btn-tactile"
          >
            <Plus className="w-4 h-4" />
            <span>Add entry</span>
          </button>
        </div>
      </section>

      {/* F4: Search, Category, Mode & Date Range Filter Panel */}
      <section className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-4 space-y-3 contrast-card">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search box */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topic, notes, subject..."
              aria-label="Search study records"
              className="w-full pl-9 pr-3 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm text-ink-navy dark:text-dark-on-surface"
            />
          </div>

          {/* Date range from */}
          <div className="md:col-span-2">
            <input
              type="date"
              value={dateFrom}
              max={dateTo || formatISODate(0)}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="From date"
              title="From date"
              className="w-full px-2.5 py-2 rounded-DEFAULT border-2 border-ink-navy/60 dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-xs font-mono"
            />
          </div>

          {/* Date range to */}
          <div className="md:col-span-2">
            <input
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              max={formatISODate(0)}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="To date"
              title="To date"
              className="w-full px-2.5 py-2 rounded-DEFAULT border-2 border-ink-navy/60 dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-xs font-mono"
            />
          </div>

          {/* Mode filter */}
          <div className="md:col-span-3">
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as 'all' | StudyRecord['mode'])}
              aria-label="Filter by mode"
              className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy/60 dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm"
            >
              <option value="all">All study modes</option>
              <option value="pomodoro">Pomodoro</option>
              <option value="deep-work">Deep work</option>
              <option value="stopwatch">Stopwatch</option>
            </select>
          </div>
        </div>

        {invertedDateRange && (
          <p className="text-xs font-medium text-coral-shape" role="alert">
            &ldquo;From&rdquo; date is after &ldquo;To&rdquo; date — adjust the range or click Clear to view all records.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto pb-1 sm:pb-0 snap-x w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setSubjectFilter('all')}
              className={cn(
                'px-3 py-1.5 sm:py-1 rounded-full text-xs font-semibold border-2 transition-colors shrink-0 snap-start active:scale-95',
                subjectFilter === 'all'
                  ? 'bg-ink-navy text-white border-ink-navy'
                  : 'bg-white dark:bg-dark-surface-container text-ink-navy dark:text-dark-on-surface border-ink-navy/25',
              )}
            >
              All subjects ({state.subjects.length})
            </button>
            {state.subjects.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSubjectFilter(sub.id)}
                className={cn(
                  'px-3 py-1.5 sm:py-1 rounded-full text-xs font-mono font-bold border-2 transition-colors shrink-0 snap-start active:scale-95',
                  subjectFilter === sub.id
                    ? 'bg-cobalt-shape text-white border-ink-navy'
                    : 'bg-white dark:bg-dark-surface-container text-ink-navy dark:text-dark-on-surface border-ink-navy/25',
                )}
              >
                {sub.code}
              </button>
            ))}

            <span className="text-light-outline-variant mx-1 shrink-0">|</span>

            <button
              type="button"
              onClick={() => applyDatePreset('7d')}
              className="px-2.5 py-1.5 sm:py-1 rounded-DEFAULT border border-ink-navy/30 text-[11px] font-semibold hover:border-ink-navy shrink-0 snap-start active:scale-95"
            >
              Last 7d
            </button>
            <button
              type="button"
              onClick={() => applyDatePreset('30d')}
              className="px-2.5 py-1.5 sm:py-1 rounded-DEFAULT border border-ink-navy/30 text-[11px] font-semibold hover:border-ink-navy shrink-0 snap-start active:scale-95"
            >
              Last 30d
            </button>
            <button
              type="button"
              onClick={() => applyDatePreset('all')}
              className="px-2.5 py-1.5 sm:py-1 rounded-DEFAULT border border-ink-navy/30 text-[11px] font-semibold hover:border-ink-navy shrink-0 snap-start active:scale-95"
            >
              All dates
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Showing {filteredRecords.length} of {sortedStudyRecords.length}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 font-semibold text-coral-shape hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.02, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -2 }}
          className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-4 contrast-card"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>Filtered study time</span>
            <Clock className="w-4 h-4 text-cobalt-shape" />
          </div>
          <div className="font-mono text-2xl md:text-3xl font-bold text-ink-navy dark:text-dark-on-surface mt-2 tabular-nums">
            <AnimatedNumber
              value={filteredMinutes / 60}
              decimals={filteredMinutes % 60 === 0 ? 0 : (filteredMinutes * 10) % 60 === 0 ? 1 : 2}
              suffix="h"
            />
          </div>
          <div className="text-xs font-mono text-light-on-surface-variant mt-0.5 tabular-nums">
            {filteredRecords.length} record{filteredRecords.length === 1 ? '' : 's'}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.07, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -2 }}
          className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-4 contrast-card"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>Average focus</span>
            <TrendingUp className="w-4 h-4 text-kelly-green" />
          </div>
          <div className="font-mono text-2xl md:text-3xl font-bold text-ink-navy dark:text-dark-on-surface mt-2 tabular-nums">
            <AnimatedNumber value={avgFocus} suffix="%" />
          </div>
          <div className="text-xs text-light-on-surface-variant mt-0.5">Across matching logs</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -2 }}
          className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-4 contrast-card"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>Goal progress</span>
            <Target className="w-4 h-4 text-sun-yellow" />
          </div>
          <div className="font-mono text-2xl md:text-3xl font-bold text-ink-navy dark:text-dark-on-surface mt-2 tabular-nums">
            <AnimatedNumber
              value={goalPct}
              decimals={goalPct % 1 === 0 ? 0 : 1}
              suffix="%"
            />
          </div>
          <div className="text-xs font-mono text-light-on-surface-variant mt-0.5 tabular-nums">
            {primaryGoal
              ? `${formatHoursClean(weeklyStudyMinutes)} / ${formatHoursClean(primaryGoal.targetMinutes)}h (7d)`
              : 'No goal'}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.17, ease: [0.16, 1, 0.3, 1] }}
          whileHover={{ y: -2 }}
          className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-4 contrast-card"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>Tasks completed</span>
            <CheckCircle2 className="w-4 h-4 text-coral-shape" />
          </div>
          <div className="font-mono text-2xl md:text-3xl font-bold text-ink-navy dark:text-dark-on-surface mt-2 tabular-nums">
            <AnimatedNumber value={completedTaskCount} />/{state.tasks.length}
          </div>
          <div className="text-xs text-light-on-surface-variant mt-0.5">Sprint list</div>
        </motion.div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Bar Chart */}
        <div className="lg:col-span-7 bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-5 contrast-card">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2 min-w-0">
              <BarChart3 className="w-4 h-4 text-cobalt-shape shrink-0" />
              <h2 className="font-display text-lg font-bold text-ink-navy dark:text-dark-on-surface truncate">
                Daily focus minutes
              </h2>
            </div>
            <AnimatePresence mode="wait">
              {selectedBarIso ? (
                (() => {
                  const activeBar = dailyBars.find((d) => d.iso === selectedBarIso);
                  if (!activeBar) return null;
                  return (
                    <motion.span
                      key={activeBar.iso}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.14 }}
                      className="px-2 py-0.5 rounded-sm bg-ink-navy text-white dark:bg-dark-primary dark:text-dark-on-primary text-[11px] font-mono font-semibold tabular-nums shrink-0"
                    >
                      {formatShortDate(activeBar.iso)} · {activeBar.mins}m
                    </motion.span>
                  );
                })()
              ) : (
                <motion.span
                  key="chart-hint"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className="text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0 sm:hidden"
                >
                  Tap bar
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div className="overflow-x-auto pb-1">
            <div
              className={cn(
                'grid gap-1 sm:gap-1.5 md:gap-2 items-end h-52 pt-4',
                range === '7d' ? 'grid-cols-7' : 'grid-cols-14 min-w-[340px]',
              )}
            >
            {dailyBars.map((d, idx) => {
              const pct = d.mins > 0 ? Math.max(12, (d.mins / maxDaily) * 100) : 5;
              const isSelected = selectedBarIso === d.iso;
              return (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => setSelectedBarIso((prev) => (prev === d.iso ? null : d.iso))}
                  onMouseEnter={() => setSelectedBarIso(d.iso)}
                  onMouseLeave={() => setSelectedBarIso((prev) => (prev === d.iso ? null : prev))}
                  aria-label={`${formatShortDate(d.iso)}: ${d.mins} minutes`}
                  aria-pressed={isSelected}
                  className="flex flex-col items-center h-full justify-end gap-1.5 focus:outline-none active:scale-95 transition-transform"
                >
                  <div className="w-full flex-1 flex items-end justify-center">
                    <motion.div
                      initial={{ scaleY: 0, opacity: 0.4 }}
                      animate={{ scaleY: 1, opacity: 1 }}
                      whileHover={{ scaleX: 1.08 }}
                      whileTap={{ scaleY: 0.94 }}
                      transition={{
                        duration: 0.38,
                        delay: Math.min(idx * 0.03, 0.35),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      style={{ height: `${pct}%`, transformOrigin: 'bottom center' }}
                      className={cn(
                        'w-full rounded-t-sm border border-ink-navy transition-shadow',
                        d.mins > 0 ? 'bg-cobalt-shape' : 'bg-light-surface-container dark:bg-dark-surface-container',
                        isSelected && 'ring-2 ring-offset-1 ring-ink-navy dark:ring-dark-primary',
                      )}
                    />
                  </div>
                  <span
                    className={cn(
                      'font-mono text-[10px] transition-colors',
                      isSelected
                        ? 'font-bold text-ink-navy dark:text-dark-on-surface'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant',
                    )}
                  >
                    {d.label}
                  </span>
                </button>
              );
            })}
            </div>
          </div>
        </div>

        {/* Subject Pacing Breakdown */}
        <div className="lg:col-span-5 bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-5 contrast-card">
          <h2 className="font-display text-lg font-bold text-ink-navy dark:text-dark-on-surface mb-4">
            Subject pacing breakdown
          </h2>
          <div className="space-y-4">
            {subjectBreakdown.map(({ sub, mins, share, targetMins, pace }) => {
              const meta = SUBJECT_COLOR_META[sub.color];
              return (
                <div key={sub.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={cn('w-3 h-3 rounded-sm border border-ink-navy shrink-0', meta.bg)}
                      />
                      <span className="font-bold text-ink-navy dark:text-dark-on-surface">
                        {sub.code}
                      </span>
                      <span className="text-xs text-light-on-surface-variant truncate hidden sm:inline">
                        {sub.name}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-bold tabular-nums shrink-0">
                      {formatMinutesCompact(mins)} ({share}%)
                    </span>
                  </div>
                  <AnimatedProgressBar
                    percent={pace}
                    barClassName={meta.bg}
                    trackClassName="h-3 rounded-full border-2 border-ink-navy bg-light-surface-container dark:bg-dark-surface overflow-hidden"
                  />
                  <div className="text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {pace}% of {formatHoursDecimal(targetMins)}h weekly target
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* F2 & F3: Full Saved History Table (Newest First, Edit & Delete) */}
      <section className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md overflow-hidden contrast-card">
        <div className="px-5 py-3.5 border-b border-ink-navy/15 dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-ink-navy dark:text-dark-on-surface">
              Saved study history ({filteredRecords.length})
            </h2>
            <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Sorted newest first · Saved automatically in your browser
            </p>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-light-primary hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        {filteredRecords.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <div className="font-display font-bold text-base text-ink-navy dark:text-dark-on-surface">
              {sortedStudyRecords.length === 0
                ? 'No study records saved yet'
                : 'No records match your current filters'}
            </div>
            <p className="text-xs text-light-on-surface-variant">
              {sortedStudyRecords.length === 0
                ? 'Add your first study entry to start tracking totals, charts, and smart alerts.'
                : 'Try clearing the search query, category filter, or date range.'}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 rounded-DEFAULT border-2 border-ink-navy text-xs font-semibold"
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEditingRecord(null);
                  setLogOpen(true);
                }}
                className="px-4 py-2 rounded-DEFAULT border-2 border-ink-navy bg-light-primary text-white text-xs font-semibold"
              >
                Add first entry
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Card Layout (< 768px — avoids horizontal table scrolling) */}
            <div className="md:hidden divide-y divide-ink-navy/10 dark:divide-dark-outline-variant">
              <AnimatePresence mode="popLayout">
                {filteredRecords.map((rec) => {
                  const sub = state.subjects.find((s) => s.id === rec.subjectId);
                  const meta = sub ? SUBJECT_COLOR_META[sub.color] : SUBJECT_COLOR_META.cobalt;
                  return (
                    <motion.div
                      key={rec.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <span
                            className={cn(
                              'px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold border border-ink-navy/25',
                              meta.softBg,
                              meta.badgeText,
                            )}
                          >
                            {sub?.code ?? 'STUDY'}
                          </span>
                          <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {formatShortDate(rec.dateISO)}
                          </span>
                        </div>
                        <span className="font-mono text-sm font-bold tabular-nums shrink-0 text-ink-navy dark:text-dark-on-surface">
                          {rec.durationMinutes}m
                        </span>
                      </div>

                      <div>
                        <div className="font-semibold text-sm text-ink-navy dark:text-dark-on-surface leading-snug">
                          {rec.topic}
                        </div>
                        {rec.notes && (
                          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                            {rec.notes}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                          <span className="capitalize text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {rec.mode}
                          </span>
                          <span className="text-kelly-green font-bold tabular-nums">
                            {rec.focusScore}% focus
                          </span>
                          {rec.confidence && (
                            <span className="text-ink-navy/80 dark:text-dark-on-surface-variant font-semibold">
                              {rec.confidence}/5 conf
                            </span>
                          )}
                        </div>
                        <div className="inline-flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingRecord(rec);
                              setLogOpen(true);
                            }}
                            aria-label={`Edit ${rec.topic}`}
                            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-sm border border-ink-navy/25 hover:border-ink-navy hover:bg-sun-yellow text-ink-navy dark:text-dark-on-surface dark:hover:text-ink-navy transition-all active:scale-90"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingRecord(rec)}
                            aria-label={`Delete ${rec.topic}`}
                            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-sm border border-ink-navy/25 hover:border-coral-shape hover:bg-coral-shape hover:text-white text-ink-navy dark:text-dark-on-surface transition-all active:scale-90"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Desktop Table Layout (768px+) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-left">
              <thead className="border-b border-ink-navy/15 dark:border-dark-outline-variant text-[11px] font-mono uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Subject</th>
                  <th className="px-5 py-3">Topic &amp; notes</th>
                  <th className="px-5 py-3">Mode</th>
                  <th className="px-5 py-3 text-right">Duration</th>
                  <th className="px-5 py-3 text-right">Focus</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-navy/10 dark:divide-dark-outline-variant">
                <AnimatePresence mode="popLayout">
                  {filteredRecords.map((rec) => {
                    const sub = state.subjects.find((s) => s.id === rec.subjectId);
                    const meta = sub ? SUBJECT_COLOR_META[sub.color] : SUBJECT_COLOR_META.cobalt;
                    return (
                      <motion.tr
                        key={rec.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container"
                      >
                        <td className="px-5 py-3 font-mono text-xs whitespace-nowrap">
                          {formatShortDate(rec.dateISO)}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          <span
                            className={cn(
                              'px-2 py-0.5 rounded-sm text-[11px] font-mono font-bold border border-ink-navy/25',
                              meta.softBg,
                              meta.badgeText,
                            )}
                          >
                            {sub?.code ?? 'STUDY'}
                          </span>
                        </td>
                        <td className="px-5 py-3 max-w-xs">
                          <div className="font-semibold text-ink-navy dark:text-dark-on-surface">
                            {rec.topic}
                          </div>
                          {rec.notes && (
                            <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                              {rec.notes}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3 text-xs capitalize text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                          {rec.mode}
                        </td>
                        <td className="px-5 py-3 text-right font-mono font-bold tabular-nums whitespace-nowrap">
                          {rec.durationMinutes}m
                        </td>
                        <td className="px-5 py-3 text-right font-mono text-kelly-green font-bold tabular-nums whitespace-nowrap">
                          <div>{rec.focusScore}%</div>
                          {rec.confidence && (
                            <div className="text-[10px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {rec.confidence}/5 conf
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingRecord(rec);
                                setLogOpen(true);
                              }}
                              aria-label={`Edit ${rec.topic}`}
                              className="min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 inline-flex items-center justify-center p-2 sm:p-1.5 rounded-sm border border-ink-navy/25 hover:border-ink-navy hover:bg-sun-yellow text-ink-navy dark:text-dark-on-surface dark:hover:text-ink-navy transition-all active:scale-90"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingRecord(rec)}
                              aria-label={`Delete ${rec.topic}`}
                              className="min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-0 inline-flex items-center justify-center p-2 sm:p-1.5 rounded-sm border border-ink-navy/25 hover:border-coral-shape hover:bg-coral-shape hover:text-white text-ink-navy dark:text-dark-on-surface transition-all active:scale-90"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>

      <LogSessionModal
        open={logOpen}
        onClose={() => {
          setLogOpen(false);
          setEditingRecord(null);
        }}
        editingRecord={editingRecord}
      />
      <GoalModal
        open={goalOpen}
        onClose={() => setGoalOpen(false)}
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
