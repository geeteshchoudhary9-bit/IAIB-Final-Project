import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Calendar, Check, Clock, Play, Plus, Trash2 } from 'lucide-react';
import { Modal } from '../components/shared/Modal';
import { SegmentedControl } from '../components/shared/SegmentedControl';
import { useStudySprint } from '../context/StudySprintContext';
import { SUBJECT_COLOR_META, formatISODate } from '../data/seedData';
import type { StudyBlock } from '../types/studysprint';
import { cn } from '../utils/cn';
import { formatShortDate, formatWeekdayShort, getWeekDates } from '../utils/formatters';

const HOURS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];

export function PlannerPage() {
  const { state, addStudyBlock, toggleStudyBlock, deleteStudyBlock, toggleTask } = useStudySprint();
  const [tab, setTab] = useState<'daily' | 'weekly'>('daily');
  const [selectedDateISO, setSelectedDateISO] = useState(formatISODate(0));
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState(state.subjects[0]?.id ?? 'cs301');
  const [startHour, setStartHour] = useState('15:00');
  const [durationMinutes, setDurationMinutes] = useState('45');
  const [blockType, setBlockType] = useState<StudyBlock['type']>('deep-work');
  const [blockError, setBlockError] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    setSubjectId((prev) =>
      state.subjects.some((s) => s.id === prev) ? prev : (state.subjects[0]?.id ?? 'cs301'),
    );
    setBlockError(null);
  }, [modalOpen, state.subjects]);

  const weekDates = getWeekDates(selectedDateISO);
  const dayBlocks = state.studyBlocks.filter((b) => b.dateISO === selectedDateISO);
  const completedBlocks = dayBlocks.filter((b) => b.completed).length;

  const openModalAtHour = (hour?: string) => {
    if (hour) setStartHour(hour);
    setTitle('');
    setDurationMinutes('45');
    setBlockError(null);
    setModalOpen(true);
  };

  const handleAddBlock = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setBlockError('Please enter a study block title.');
      return;
    }
    const mins = Number(durationMinutes.trim());
    if (!durationMinutes.trim() || Number.isNaN(mins) || !Number.isInteger(mins) || mins < 15 || mins > 180) {
      setBlockError('Duration must be a whole number between 15 and 180 minutes.');
      return;
    }
    addStudyBlock({
      title: trimmed,
      subjectId: state.subjects.some((s) => s.id === subjectId)
        ? subjectId
        : (state.subjects[0]?.id ?? 'cs301'),
      dateISO: selectedDateISO,
      startHour,
      durationMinutes: mins,
      type: blockType,
      completed: false,
    });
    setTitle('');
    setDurationMinutes('45');
    setBlockError(null);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-page-enter">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
            My Planner · {formatShortDate(selectedDateISO)}
          </span>
          <h1 className="font-display text-3xl font-bold text-ink-navy dark:text-dark-on-surface mt-0.5">
            Schedule your study blocks
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            {completedBlocks} of {dayBlocks.length} blocks complete on {formatShortDate(selectedDateISO)}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl<'daily' | 'weekly'>
            value={tab}
            onChange={setTab}
            options={[
              { value: 'daily', label: 'Daily' },
              { value: 'weekly', label: 'Weekly' },
            ]}
          />
          <Link
            to="/calendar"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm font-semibold text-ink-navy dark:text-dark-on-surface hover:bg-light-surface-container"
          >
            <Calendar className="w-4 h-4" />
            <span>Calendar</span>
          </Link>
          <button
            type="button"
            onClick={() => openModalAtHour()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT border-2 border-ink-navy bg-light-primary text-white text-sm font-semibold hover:bg-cobalt-shape btn-tactile"
          >
            <Plus className="w-4 h-4" />
            <span>New block</span>
          </button>
        </div>
      </section>

      {/* Week Strip Selector */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {weekDates.map((iso) => {
          const active = iso === selectedDateISO;
          const count = state.studyBlocks.filter((b) => b.dateISO === iso).length;
          return (
            <button
              key={iso}
              type="button"
              onClick={() => setSelectedDateISO(iso)}
              className={cn(
                'px-0.5 py-2 sm:p-2 md:p-3 min-h-[58px] sm:min-h-0 rounded-DEFAULT border-2 text-center transition-all active:scale-95 min-w-0',
                active
                  ? 'bg-ink-navy dark:bg-dark-primary text-white dark:text-dark-on-primary border-ink-navy'
                  : 'bg-white dark:bg-dark-surface-container-low text-ink-navy dark:text-dark-on-surface border-ink-navy/20 dark:border-dark-outline-variant hover:border-ink-navy',
              )}
            >
              <div className="text-[10px] sm:text-[11px] font-semibold opacity-80 truncate">{formatWeekdayShort(iso)}</div>
              <div className="font-mono text-sm md:text-base font-bold tabular-nums mt-0.5">
                {iso.slice(-2)}
              </div>
              <div className="text-[10px] font-mono opacity-75 mt-0.5">
                {count > 0 ? `${count} blk` : '·'}
              </div>
            </button>
          );
        })}
      </div>

      {tab === 'daily' ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Hourly Timeline */}
          <div className="lg:col-span-8 bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md overflow-hidden contrast-card">
            <div className="px-4 py-3 border-b border-ink-navy/15 dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-between">
              <span className="font-display font-bold text-sm text-ink-navy dark:text-dark-on-surface">
                Time-blocked timeline
              </span>
              <span className="text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Click any slot to schedule
              </span>
            </div>

            <div className="divide-y divide-ink-navy/10 dark:divide-dark-outline-variant">
              {HOURS.map((hour) => {
                const slotBlocks = dayBlocks.filter((b) => b.startHour === hour);
                return (
                  <div key={hour} className="flex items-stretch min-h-[64px]">
                    <div className="w-16 md:w-20 shrink-0 px-3 py-3 font-mono text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface-container-low/60 dark:bg-dark-surface-container/50 border-r border-ink-navy/10 dark:border-dark-outline-variant tabular-nums">
                      {hour}
                    </div>
                    <div className="flex-1 p-2 flex flex-col gap-2">
                      {slotBlocks.length === 0 ? (
                        <button
                          type="button"
                          onClick={() => openModalAtHour(hour)}
                          className="w-full h-full min-h-[44px] rounded-sm border border-dashed border-transparent hover:border-ink-navy/35 hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container transition-colors text-left px-3 text-xs text-light-on-surface-variant/0 hover:text-light-on-surface-variant"
                        >
                          + Schedule block at {hour}
                        </button>
                      ) : (
                        slotBlocks.map((block) => {
                          const sub = state.subjects.find((s) => s.id === block.subjectId);
                          const meta = sub ? SUBJECT_COLOR_META[sub.color] : SUBJECT_COLOR_META.cobalt;
                          return (
                            <div
                              key={block.id}
                              className={cn(
                                'flex items-center justify-between gap-3 px-3 py-2.5 rounded-DEFAULT border-2 border-ink-navy transition-colors',
                                block.completed
                                  ? 'bg-light-surface-container-low dark:bg-dark-surface-container opacity-75'
                                  : meta.softBg,
                              )}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => toggleStudyBlock(block.id)}
                                  className="p-2.5 -m-2.5 sm:p-0 sm:m-0 flex items-center justify-center shrink-0 active:scale-90 transition-transform"
                                  aria-label="Toggle block completion"
                                >
                                  <span
                                    className={cn(
                                      'w-5 h-5 rounded-sm border-2 border-ink-navy flex items-center justify-center',
                                      block.completed ? 'bg-kelly-green text-white' : 'bg-white',
                                    )}
                                  >
                                    {block.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                  </span>
                                </button>
                                <div className="min-w-0">
                                  <div
                                    className={cn(
                                      'text-sm font-bold text-ink-navy dark:text-dark-on-surface truncate',
                                      block.completed && 'line-through',
                                    )}
                                  >
                                    {block.title}
                                  </div>
                                  <div className="flex items-center gap-2 text-[11px] font-mono text-ink-navy/80 dark:text-dark-on-surface-variant mt-0.5 tabular-nums">
                                    <span>{sub?.code ?? 'STUDY'}</span>
                                    <span>·</span>
                                    <span>{block.durationMinutes}m</span>
                                    <span>·</span>
                                    <span className="capitalize">{block.type}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <Link
                                  to="/focus"
                                  className="min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 sm:p-1.5 rounded-sm border border-ink-navy bg-white text-ink-navy hover:bg-sun-yellow active:scale-90 transition-transform"
                                  title="Start focus session"
                                >
                                  <Play className="w-3.5 h-3.5 fill-current" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => deleteStudyBlock(block.id)}
                                  className="min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-2 sm:p-1.5 text-ink-navy/60 hover:text-coral-shape active:scale-90 transition-transform"
                                  aria-label="Delete study block"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Sidebar: Sprint Task Queue & Upcoming Deadlines */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-4 contrast-card">
              <h2 className="font-display text-base font-bold text-ink-navy dark:text-dark-on-surface mb-3">
                Task queue ({state.tasks.length})
              </h2>
              <div className="space-y-2">
                {state.tasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-start gap-2.5 p-2.5 rounded-DEFAULT border border-ink-navy/20 dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTask(t.id)}
                      aria-label={t.completed ? 'Mark task incomplete' : 'Mark task complete'}
                      className="p-2.5 -m-2.5 sm:p-0 sm:m-0 mt-0.5 flex items-center justify-center shrink-0 active:scale-90 transition-transform"
                    >
                      <span
                        className={cn(
                          'w-4 h-4 rounded-sm border border-ink-navy flex items-center justify-center',
                          t.completed ? 'bg-kelly-green text-white' : 'bg-white',
                        )}
                      >
                        {t.completed && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </button>
                    <div className="min-w-0 flex-1">
                      <div
                        className={cn(
                          'text-xs font-semibold text-ink-navy dark:text-dark-on-surface',
                          t.completed && 'line-through opacity-60',
                        )}
                      >
                        {t.title}
                      </div>
                      <div className="text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        <span>{t.estimatedMinutes}m · {t.dueLabel}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-sun-yellow border-2 border-ink-navy rounded-md p-4 text-ink-navy">
              <div className="text-xs font-mono font-bold uppercase tracking-wider">
                Upcoming milestones
              </div>
              <div className="mt-3 space-y-2">
                {state.events.map((ev) => (
                  <div key={ev.id} className="p-2.5 rounded-DEFAULT bg-white border border-ink-navy">
                    <div className="text-xs font-bold">{ev.title}</div>
                    <div className="text-[11px] font-mono text-ink-navy/75 mt-0.5">
                      {formatShortDate(ev.dateISO)} · {ev.location}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* Weekly Matrix View */
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekDates.map((iso) => {
            const blocks = state.studyBlocks.filter((b) => b.dateISO === iso);
            return (
              <div
                key={iso}
                className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-3 flex flex-col min-h-[220px]"
              >
                <div className="flex items-center justify-between pb-2 border-b border-ink-navy/15 dark:border-dark-outline-variant mb-2">
                  <span className="font-display font-bold text-sm text-ink-navy dark:text-dark-on-surface">
                    {formatWeekdayShort(iso)}
                  </span>
                  <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {iso.slice(-2)}
                  </span>
                </div>
                <div className="space-y-2 flex-1">
                  {blocks.length === 0 ? (
                    <div className="text-xs text-light-on-surface-variant/70 dark:text-dark-on-surface-variant py-4 text-center">
                      Open day
                    </div>
                  ) : (
                    blocks.map((b) => {
                      const sub = state.subjects.find((s) => s.id === b.subjectId);
                      const meta = sub ? SUBJECT_COLOR_META[sub.color] : SUBJECT_COLOR_META.cobalt;
                      return (
                        <div
                          key={b.id}
                          className={cn(
                            'p-2 rounded-sm border border-ink-navy text-xs',
                            meta.softBg,
                          )}
                        >
                          <div className="font-mono font-bold text-[10px] tabular-nums">{b.startHour}</div>
                          <div className="font-semibold text-ink-navy dark:text-dark-on-surface mt-0.5 leading-snug">
                            {b.title}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDateISO(iso);
                    setModalOpen(true);
                  }}
                  className="mt-2 w-full py-1 rounded-sm border border-dashed border-ink-navy/30 text-[11px] font-semibold text-ink-navy/70 dark:text-dark-on-surface-variant hover:border-ink-navy hover:text-ink-navy"
                >
                  + Add
                </button>
              </div>
            );
          })}
        </section>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule study block"
        subtitle={`Adding block for ${formatShortDate(selectedDateISO)}`}
      >
        <form onSubmit={handleAddBlock} noValidate className="space-y-4">
          {blockError && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-coral-shape" role="alert">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{blockError}</span>
            </p>
          )}
          <div>
            <label className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1">
              Block title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (blockError) setBlockError(null);
              }}
              placeholder="e.g., Review DP recurrence formulas"
              autoFocus
              className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm text-ink-navy dark:text-dark-on-surface"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1">
                Subject
              </label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm text-ink-navy dark:text-dark-on-surface"
              >
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1">
                Start hour
              </label>
              <select
                value={startHour}
                onChange={(e) => setStartHour(e.target.value)}
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm font-mono text-ink-navy dark:text-dark-on-surface"
              >
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1">
                Duration (min)
              </label>
              <input
                type="number"
                min={15}
                max={180}
                step={15}
                value={durationMinutes}
                onChange={(e) => {
                  setDurationMinutes(e.target.value);
                  if (blockError) setBlockError(null);
                }}
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm font-mono tabular-nums text-ink-navy dark:text-dark-on-surface"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink-navy dark:text-dark-on-surface mb-1">
                Block type
              </label>
              <select
                value={blockType}
                onChange={(e) => setBlockType(e.target.value as StudyBlock['type'])}
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm text-ink-navy dark:text-dark-on-surface"
              >
                <option value="deep-work">Deep work</option>
                <option value="review">Review</option>
                <option value="lab">Lab prep</option>
                <option value="break">Break</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-DEFAULT border-2 border-ink-navy text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-DEFAULT border-2 border-ink-navy bg-light-primary text-white text-sm font-semibold"
            >
              Schedule
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
