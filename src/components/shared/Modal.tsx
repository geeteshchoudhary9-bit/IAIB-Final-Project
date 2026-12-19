import { useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '../../utils/cn';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-lg',
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink-navy/55"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            className={cn(
              'w-full bg-light-surface-bright dark:bg-dark-surface-container-low border-2 border-b-0 sm:border-b-2 border-ink-navy dark:border-dark-outline-variant rounded-t-xl sm:rounded-md overflow-hidden max-h-[88vh] sm:max-h-[90vh] flex flex-col pb-[env(safe-area-inset-bottom)] sm:pb-0',
              maxWidthClass,
            )}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile grab indicator */}
            <div className="sm:hidden flex justify-center pt-2 bg-light-surface-container-low dark:bg-dark-surface-container">
              <span className="w-10 h-1 rounded-full bg-ink-navy/25 dark:bg-dark-outline" />
            </div>

            <div className="flex items-start justify-between gap-4 px-5 py-3.5 sm:py-4 border-b border-ink-navy/15 dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container">
              <div>
                <h2 className="font-display text-lg font-bold text-ink-navy dark:text-dark-on-surface leading-tight">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                    {subtitle}
                  </p>
                )}
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-10 h-10 sm:w-8 sm:h-8 rounded-DEFAULT border border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container-high flex items-center justify-center text-ink-navy dark:text-dark-on-surface hover:bg-ink-navy hover:text-white transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>
            <div className="p-5 overflow-y-auto overscroll-contain">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
