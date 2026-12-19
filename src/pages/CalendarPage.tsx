import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AlertCircle, ChevronLeft, ChevronRight, MapPin, Plus, Search, Trash2 } from 'lucide-react';
import { Modal } from '../components/shared/Modal';
import { useStudySprint } from '../context/StudySprintContext';
import { formatISODate } from '../data/seedData';
import type { CalendarCategory } from '../types/studysprint';
import { cn } from '../utils/cn';
import { formatShortDate, getMonthGridDates, isValidRealDateISO } from '../utils/formatters';

const CATEGORY_STYLE: Record<CalendarCategory, { label: string; bg: string; text: string }> = {
  exam: { label: 'Exam', bg: 'bg-coral-shape', text: 'text-white' },
  deadline: { label: 'Deadline', bg: 'bg-sun-yellow', text: 'text-ink-navy' },
  lecture: { label: 'Lecture', bg: 'bg-cobalt-shape', text: 'text-white' },
  study: { label: 'Study', bg: 'bg-kelly-green', text: 'text-white' },
};

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function CalendarPage() {
  const { state, addEvent, deleteEvent } = useStudySprint();
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | CalendarCategory>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [dateISO, setDateISO] = useState(formatISODate(1));
  const [startTime, setStartTime] = useState('10:00');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<CalendarCategory>('deadline');
  const [subjectId, setSubjectId] = useState(state.subjects[0]?.id ?? 'cs301');
  const [eventError, setEventError] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    setSubjectId((prev) =>
      state.subjects.some((s) => s.id === prev) ? prev : (state.subjects[0]?.id ?? 'cs301'),
    );
    setEventError(null);
  }, [modalOpen, state.subjects]);

  const todayISO = formatISODate(0);
  const gridDates = useMemo(() => getMonthGridDates(viewYear, viewMonth), [viewYear, viewMonth]);
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const filteredEvents = useMemo(
    () =>
      state.events.filter((ev) => {
        const matchesCat = selectedCategory === 'all' || ev.category === selectedCategory;
        const q = query.trim().toLowerCase();
        const matchesQuery =
          !q ||
          ev.title.toLowerCase().includes(q) ||
          ev.location.toLowerCase().includes(q);
        return matchesCat && matchesQuery;
      }),
    [state.events, selectedCategory, query],
  );

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setEventError('Please enter an event title.');
      return;
    }
    if (!dateISO.trim() || !isValidRealDateISO(dateISO.trim())) {
      setEventError('Enter a valid calendar date.');
      return;
    }
    addEvent({
      title: trimmedTitle,
      dateISO: dateISO.trim(),
      startTime,
      endTime: startTime,
      location: location.trim() || 'Campus',
      category,
      subjectId: state.subjects.some((s) => s.id === subjectId)
        ? subjectId
        : state.subjects[0]?.id,
    });
    setTitle('');
    setLocation('');
    setEventError(null);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-page-enter">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Academic Calendar
          </span>
          <h1 className="font-display text-3xl font-bold text-ink-navy dark:text-dark-on-surface mt-0.5">
            {monthLabel}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex border-2 border-ink-navy dark:border-dark-outline-variant rounded-DEFAULT overflow-hidden bg-white dark:bg-dark-surface-container">
            <button
              type="button"
              onClick={prevMonth}
              className="px-2.5 py-2 hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setViewYear(today.getFullYear());
                setViewMonth(today.getMonth());
              }}
              className="px-3 py-2 text-xs font-semibold border-x border-ink-navy/20 dark:border-dark-outline-variant hover:bg-light-surface-container"
            >
              Today
            </button>
            <button
              type="button"
              onClick={nextMonth}
              className="px-2.5 py-2 hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT border-2 border-ink-navy bg-light-primary text-white text-sm font-semibold hover:bg-cobalt-shape btn-tactile"
          >
            <Plus className="w-4 h-4" />
            <span>Add event</span>
          </button>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'exam', 'deadline', 'lecture', 'study'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-semibold border-2 transition-colors capitalize',
                selectedCategory === cat
                  ? 'bg-ink-navy dark:bg-dark-primary text-white dark:text-dark-on-primary border-ink-navy'
                  : 'bg-white dark:bg-dark-surface-container text-ink-navy dark:text-dark-on-surface border-ink-navy/25 dark:border-dark-outline-variant hover:border-ink-navy',
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events..."
            className="w-full pl-9 pr-3 py-1.5 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm text-ink-navy dark:text-dark-on-surface"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Month Grid */}
        <div className="lg:col-span-8 bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md overflow-hidden contrast-card">
          <div className="grid grid-cols-7 border-b-2 border-ink-navy dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-[11px] font-mono font-bold uppercase text-ink-navy dark:text-dark-on-surface"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-ink-navy/15 dark:divide-dark-outline-variant">
            {gridDates.map((iso) => {
              const monthNum = Number(iso.slice(5, 7)) - 1;
              const inCurrentMonth = monthNum === viewMonth;
              const isToday = iso === todayISO;
              const dayEvents = filteredEvents.filter((ev) => ev.dateISO === iso);
              return (
                <div
                  key={iso}
                  className={cn(
                    'min-w-0 overflow-hidden min-h-[60px] sm:min-h-[76px] md:min-h-[92px] p-1 sm:p-1.5 md:p-2 flex flex-col gap-1',
                    !inCurrentMonth && 'bg-light-surface/70 dark:bg-dark-surface/50 opacity-55',
                    isToday && 'bg-light-surface-container-high/50 dark:bg-dark-surface-container-high/50',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        'font-mono text-xs font-bold tabular-nums px-1.5 py-0.5 rounded-sm',
                        isToday
                          ? 'bg-cobalt-shape text-white'
                          : 'text-ink-navy dark:text-dark-on-surface',
                      )}
                    >
                      {Number(iso.slice(-2))}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {dayEvents.map((ev) => {
                      const style = CATEGORY_STYLE[ev.category];
                      return (
                        <div
                          key={ev.id}
                          className={cn(
                            'px-1.5 py-0.5 rounded-sm text-[10px] font-semibold truncate border border-ink-navy',
                            style.bg,
                            style.text,
                          )}
                          title={`${ev.title} (${ev.startTime})`}
                        >
                          {ev.title}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Agenda Sidebar */}
        <div className="lg:col-span-4 bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-5 contrast-card">
          <h2 className="font-display text-lg font-bold text-ink-navy dark:text-dark-on-surface mb-4">
            Upcoming agenda ({filteredEvents.length})
          </h2>

          {filteredEvents.length === 0 ? (
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No matching events found. Add one to keep deadlines visible.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredEvents.map((ev) => {
                const style = CATEGORY_STYLE[ev.category];
                return (
                  <div
                    key={ev.id}
                    className="p-3.5 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded-full text-[10px] font-bold border border-ink-navy',
                          style.bg,
                          style.text,
                        )}
                      >
                        {style.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteEvent(ev.id)}
                        className="text-light-on-surface-variant hover:text-coral-shape"
                        aria-label="Delete event"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h3 className="font-display font-bold text-sm text-ink-navy dark:text-dark-on-surface mt-2">
                      {ev.title}
                    </h3>
                    <div className="text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      {formatShortDate(ev.dateISO)} · {ev.startTime}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{ev.location}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add calendar event"
        subtitle="Track exams, deadlines, lectures, or extra review blocks."
      >
        <form onSubmit={handleCreate} noValidate className="space-y-4">
          {eventError && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-coral-shape" role="alert">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{eventError}</span>
            </p>
          )}
          <div>
            <label className="block text-xs font-semibold mb-1">Event title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (eventError) setEventError(null);
              }}
              placeholder="e.g., BIO 210 Midterm Review"
              autoFocus
              className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Date</label>
              <input
                type="date"
                value={dateISO}
                onChange={(e) => setDateISO(e.target.value)}
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm font-mono"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CalendarCategory)}
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm"
              >
                <option value="deadline">Deadline</option>
                <option value="exam">Exam</option>
                <option value="lecture">Lecture</option>
                <option value="study">Study</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Subject</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm"
              >
                {state.subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Room or link"
              className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm"
            />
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
              Save event
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
