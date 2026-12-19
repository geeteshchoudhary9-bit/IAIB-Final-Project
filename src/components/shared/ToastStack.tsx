import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, X } from 'lucide-react';
import type { ToastMessage } from '../../types/studysprint';
import { cn } from '../../utils/cn';

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  return (
    <div
      className="fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] md:bottom-6 right-4 md:right-6 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className={cn(
              'pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-DEFAULT border-2 border-ink-navy',
              toast.tone === 'warning'
                ? 'bg-sun-yellow text-ink-navy'
                : toast.tone === 'info'
                  ? 'bg-white dark:bg-dark-surface-container-high text-ink-navy dark:text-dark-on-surface'
                  : 'bg-ink-navy text-white',
            )}
          >
            {toast.tone === 'info' ? (
              <Info className="w-4 h-4 mt-0.5 shrink-0 text-cobalt-shape dark:text-dark-primary" />
            ) : (
              <CheckCircle2
                className={cn(
                  'w-4 h-4 mt-0.5 shrink-0',
                  toast.tone === 'warning' ? 'text-ink-navy' : 'text-sun-yellow',
                )}
              />
            )}
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold leading-tight">{toast.title}</div>
              {toast.description && (
                <div className="text-xs opacity-80 mt-0.5 truncate">{toast.description}</div>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="opacity-70 hover:opacity-100 p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
