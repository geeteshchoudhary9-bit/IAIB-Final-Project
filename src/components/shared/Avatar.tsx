import { useEffect, useState } from 'react';
import { cn } from '../../utils/cn';

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  xs: 'w-7 h-7 text-[11px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-16 h-16 text-xl',
  xl: 'w-28 h-28 md:w-36 md:h-36 text-3xl',
};

export function Avatar({ src, name, size = 'sm', className }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        onError={() => setFailed(true)}
        className={cn(
          'rounded-full object-cover border border-ink-navy dark:border-dark-outline-variant bg-light-surface shrink-0',
          SIZE_MAP[size],
          className,
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        'rounded-full border border-ink-navy dark:border-dark-outline-variant bg-cobalt-shape text-white font-display font-bold flex items-center justify-center shrink-0 select-none',
        SIZE_MAP[size],
        className,
      )}
      aria-label={name}
    >
      {initials || 'SS'}
    </div>
  );
}
