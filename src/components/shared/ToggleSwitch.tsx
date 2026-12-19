import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}

export function ToggleSwitch({ checked, onChange, label, description }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between gap-4 py-2.5 min-h-[48px] text-left rounded-DEFAULT active:bg-light-surface-container/60 dark:active:bg-dark-surface-container/60 transition-colors"
    >
      <div className="min-w-0">
        <div className="text-sm font-semibold text-ink-navy dark:text-dark-on-surface">
          {label}
        </div>
        {description && (
          <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            {description}
          </div>
        )}
      </div>
      <span
        className={cn(
          'relative w-12 h-7 rounded-full border-2 border-ink-navy dark:border-dark-outline transition-colors shrink-0 flex items-center px-0.5',
          checked
            ? 'bg-light-primary justify-end'
            : 'bg-light-surface-container-highest dark:bg-dark-surface-container-highest justify-start',
        )}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 520, damping: 32 }}
          className="w-5 h-5 rounded-full border border-ink-navy bg-white"
        />
      </span>
    </button>
  );
}
