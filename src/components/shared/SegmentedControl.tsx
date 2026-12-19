import { useId } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  const pillId = useId();
  return (
    <div
      className={cn(
        'inline-flex p-1 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container',
        className,
      )}
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'relative px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors duration-120',
              active
                ? 'text-white dark:text-dark-on-primary'
                : 'text-ink-navy/75 dark:text-dark-on-surface-variant hover:text-ink-navy dark:hover:text-dark-on-surface',
            )}
          >
            {active && (
              <motion.span
                layoutId={`segmented-pill-${pillId}`}
                transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                className="absolute inset-0 rounded-sm bg-ink-navy dark:bg-dark-primary"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
