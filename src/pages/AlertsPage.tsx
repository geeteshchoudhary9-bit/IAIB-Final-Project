import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  BellOff,
  CheckCheck,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import { Modal } from '../components/shared/Modal';
import { GoalModal } from '../components/shared/GoalModal';
import { SmartAlertsStrip } from '../components/shared/SmartAlertsStrip';
import { ToggleSwitch } from '../components/shared/ToggleSwitch';
import { useStudySprint } from '../context/StudySprintContext';
import type { NotificationCategory } from '../types/studysprint';
import { cn } from '../utils/cn';

const CATEGORIES: { id: NotificationCategory; label: string }[] = [
  { id: 'all', label: 'All alerts' },
  { id: 'deadlines', label: 'Deadlines' },
  { id: 'reminders', label: 'Reminders' },
  { id: 'streaks', label: 'Streaks' },
  { id: 'system', label: 'System' },
];

export function AlertsPage() {
  const {
    state,
    smartAlerts,
    primaryGoal,
    unreadCount,
    toggleNotificationRead,
    markAllNotificationsRead,
    updateSettings,
  } = useStudySprint();
  const [category, setCategory] = useState<NotificationCategory>('all');
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [goalOpen, setGoalOpen] = useState(false);

  const visible = state.notifications.filter(
    (n) => category === 'all' || n.category === category,
  );

  return (
    <div className="space-y-6 animate-page-enter">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Notifications &amp; Smart Alerts
          </span>
          <h1 className="font-display text-3xl font-bold text-ink-navy dark:text-dark-on-surface mt-0.5">
            Inbox ({unreadCount} unread)
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Quiet hours set from{' '}
            <span className="font-mono font-semibold">{state.settings.quietHoursStart}</span> to{' '}
            <span className="font-mono font-semibold">{state.settings.quietHoursEnd}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={markAllNotificationsRead}
            disabled={unreadCount === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm font-semibold disabled:opacity-50"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark all read</span>
          </button>
          <button
            type="button"
            onClick={() => setPrefsOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT border-2 border-ink-navy bg-light-primary text-white text-sm font-semibold hover:bg-cobalt-shape btn-tactile"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Alert rules</span>
          </button>
        </div>
      </section>

      {/* F6: Dynamic Data-Driven Smart Alerts */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink-navy dark:text-dark-on-surface">
            Live study insights ({smartAlerts.length})
          </h2>
          <span className="text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Recalculates automatically on every change
          </span>
        </div>
        <SmartAlertsStrip alerts={smartAlerts} onEditGoal={() => setGoalOpen(true)} />
      </section>

      <div className="pt-2 border-t border-ink-navy/15 dark:border-dark-outline-variant">
        <h2 className="font-display text-lg font-bold text-ink-navy dark:text-dark-on-surface mb-3">
          Activity feed
        </h2>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={cn(
              'px-3 py-1 rounded-full text-xs font-semibold border-2 transition-colors',
              category === cat.id
                ? 'bg-ink-navy text-white border-ink-navy'
                : 'bg-white dark:bg-dark-surface-container text-ink-navy dark:text-dark-on-surface border-ink-navy/25',
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {visible.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy rounded-md p-10 text-center"
            >
              <BellOff className="w-8 h-8 mx-auto text-light-on-surface-variant mb-2" />
              <div className="font-display font-bold text-ink-navy dark:text-dark-on-surface">
                No alerts in this filter
              </div>
              <p className="text-xs text-light-on-surface-variant mt-1">
                Everything is quiet and on rhythm.
              </p>
            </motion.div>
          ) : (
            visible.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className={cn(
                  'p-4 md:p-5 rounded-md border-2 border-ink-navy dark:border-dark-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4 ink-hover-card',
                  item.read
                    ? 'bg-light-surface-container-low dark:bg-dark-surface-container opacity-80'
                    : 'bg-white dark:bg-dark-surface-container-low',
                )}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-DEFAULT border-2 border-ink-navy flex items-center justify-center shrink-0',
                      item.category === 'deadlines'
                        ? 'bg-coral-shape text-white'
                        : item.category === 'streaks'
                          ? 'bg-sun-yellow text-ink-navy'
                          : 'bg-cobalt-shape text-white',
                    )}
                  >
                    <Bell className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {!item.read && (
                        <span className="w-2 h-2 rounded-full bg-coral-shape shrink-0" />
                      )}
                      <h2 className="font-display font-bold text-base text-ink-navy dark:text-dark-on-surface">
                        {item.title}
                      </h2>
                      <span className="text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {item.timestampLabel}
                      </span>
                    </div>
                    <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                      {item.body}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleNotificationRead(item.id)}
                    className="px-3 py-1.5 rounded-DEFAULT border border-ink-navy/35 text-xs font-semibold hover:border-ink-navy"
                  >
                    {item.read ? 'Mark unread' : 'Mark read'}
                  </button>
                  {item.actionRoute && (
                    <Link
                      to={item.actionRoute}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-DEFAULT border-2 border-ink-navy bg-ink-navy text-white text-xs font-semibold hover:bg-light-primary"
                    >
                      <span>{item.actionLabel ?? 'Open'}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      <Modal
        open={prefsOpen}
        onClose={() => setPrefsOpen(false)}
        title="Notification preferences"
        subtitle="Control which StudySprint nudges stay active."
      >
        <div className="divide-y divide-ink-navy/10 dark:divide-dark-outline-variant">
          <ToggleSwitch
            label="Push study reminders"
            description="Notify before scheduled planner blocks."
            checked={state.settings.pushReminders}
            onChange={(v) => updateSettings({ pushReminders: v })}
          />
          <ToggleSwitch
            label="Deadline warnings"
            description="Alert when tasks or exams are due within 24 hours."
            checked={state.settings.deadlineAlerts}
            onChange={(v) => updateSettings({ deadlineAlerts: v })}
          />
          <ToggleSwitch
            label="Streak check-ins"
            description="Evening reminder if you haven't logged a session."
            checked={state.settings.streakAlerts}
            onChange={(v) => updateSettings({ streakAlerts: v })}
          />
          <ToggleSwitch
            label="Weekly email digest"
            description="Sunday recap of total study hours and goal progress."
            checked={state.settings.emailDigest}
            onChange={(v) => updateSettings({ emailDigest: v })}
          />
        </div>
      </Modal>

      <GoalModal
        open={goalOpen}
        onClose={() => setGoalOpen(false)}
        goal={primaryGoal}
      />
    </div>
  );
}
