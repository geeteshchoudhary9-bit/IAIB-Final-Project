import { useEffect, useRef, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../utils/cn';

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}

/**
 * Smoothly interpolates numeric KPI values whenever entries are added, edited, or deleted.
 * Respects both OS prefers-reduced-motion and the in-app reduced motion toggle.
 */
export function AnimatedNumber({
  value,
  decimals = 0,
  suffix = '',
  className,
}: AnimatedNumberProps) {
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const displayRef = useRef(value);

  useEffect(() => {
    const appReduced =
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('reduced-motion');
    if (shouldReduceMotion || appReduced) {
      displayRef.current = value;
      setDisplay(value);
      return;
    }
    const controls = animate(displayRef.current, value, {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        displayRef.current = latest;
        setDisplay(latest);
      },
    });
    return () => controls.stop();
  }, [value, shouldReduceMotion]);

  const formatted =
    decimals > 0 ? display.toFixed(decimals) : String(Math.round(display));

  return (
    <span className={cn('tabular-nums', className)}>
      {formatted}
      {suffix}
    </span>
  );
}

interface AnimatedProgressBarProps {
  percent: number;
  barClassName?: string;
  trackClassName?: string;
}

export function AnimatedProgressBar({
  percent,
  barClassName = 'bg-kelly-green',
  trackClassName = 'h-3.5 rounded-full border-2 border-ink-navy dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container overflow-hidden',
}: AnimatedProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className={trackClassName}>
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: clamped / 100 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: 'left center' }}
        className={cn('h-full w-full', barClassName)}
      />
    </div>
  );
}
