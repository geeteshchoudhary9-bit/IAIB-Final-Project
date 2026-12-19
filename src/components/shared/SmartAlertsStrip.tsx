import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CalendarClock, Sparkles, TrendingUp, AlertTriangle } from 'lucide-react';
import type { SmartAlert, SmartAlertTone } from '../../utils/smartAlerts';
import { cn } from '../../utils/cn';

const TONE_STYLES: Record<
  SmartAlertTone,
  { card: string; badge: string; icon: typeof Sparkles }
> = {
  cobalt: {
    card: 'bg-light-surface-container dark:bg-dark-surface-container-high border-ink-navy dark:border-dark-outline-variant',
    badge: 'bg-cobalt-shape text-white',
    icon: CalendarClock,
  },
  sun: {
    card: 'bg-[#FEF9C3] dark:bg-[#3F2E00]/70 border-ink-navy dark:border-dark-outline-variant',
    badge: 'bg-sun-yellow text-ink-navy',
    icon: Sparkles,
  },
  coral: {
    card: 'bg-[#FEE2E2] dark:bg-[#450A0A]/75 border-ink-navy dark:border-dark-outline-variant',
    badge: 'bg-coral-shape text-white',
    icon: AlertTriangle,
  },
  kelly: {
    card: 'bg-[#DCFCE7] dark:bg-[#052E16]/75 border-ink-navy dark:border-dark-outline-variant',
    badge: 'bg-kelly-green text-white',
    icon: TrendingUp,
  },
};

interface SmartAlertsStripProps {
  alerts: SmartAlert[];
  compact?: boolean;
  onEditGoal?: () => void;
}

export function SmartAlertsStrip({ alerts, compact = false, onEditGoal }: SmartAlertsStripProps) {
  if (alerts.length === 0) return null;

  return (
    <div
      className={cn(
        'grid gap-3',
        compact ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-2',
      )}
    >
      <AnimatePresence mode="popLayout">
        {alerts.map((alert, idx) => {
          const style = TONE_STYLES[alert.tone];
          const Icon = style.icon;
          const isGoalEdit = alert.actionLabel === 'Edit goal' || alert.actionLabel === 'Update goal';

          return (
            <motion.div
              key={`${alert.id}-${alert.badge}`}
              layout
              initial={{ opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.24, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -2 }}
              className={cn(
                'rounded-md border-2 p-4 flex flex-col justify-between gap-3 transition-shadow hover:shadow-[3px_3px_0px_#131B2E]',
                style.card,
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border border-ink-navy',
                      style.badge,
                    )}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{alert.badge}</span>
                  </span>
                  {alert.metricLabel && (
                    <span className="font-mono text-xs font-bold text-ink-navy dark:text-dark-on-surface tabular-nums">
                      {alert.metricLabel}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-bold text-sm md:text-base text-ink-navy dark:text-dark-on-surface leading-snug">
                  {alert.title}
                </h3>
                <p className="text-xs text-ink-navy/80 dark:text-dark-on-surface-variant mt-1 leading-relaxed">
                  {alert.message}
                </p>
              </div>

              {alert.actionLabel && (
                <div className="flex justify-end">
                  {isGoalEdit && onEditGoal ? (
                    <button
                      type="button"
                      onClick={onEditGoal}
                      className="inline-flex items-center gap-1 text-xs font-bold text-ink-navy dark:text-dark-on-surface hover:underline"
                    >
                      <span>{alert.actionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <Link
                      to={alert.actionRoute ?? '/'}
                      className="inline-flex items-center gap-1 text-xs font-bold text-ink-navy dark:text-dark-on-surface hover:underline"
                    >
                      <span>{alert.actionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
