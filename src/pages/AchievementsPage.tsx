import { useState } from 'react';
import { Award, Flame, Lock, Trophy } from 'lucide-react';
import { MaterialIcon } from '../components/shared/MaterialIcon';
import { Modal } from '../components/shared/Modal';
import { SegmentedControl } from '../components/shared/SegmentedControl';
import { useStudySprint } from '../context/StudySprintContext';
import { SUBJECT_COLOR_META } from '../data/seedData';
import type { BadgeItem } from '../types/studysprint';
import { cn } from '../utils/cn';

export function AchievementsPage() {
  const { badges, studyStreakDays } = useStudySprint();
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [selected, setSelected] = useState<BadgeItem | null>(null);

  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const totalXp = badges
    .filter((b) => b.unlocked)
    .reduce((sum, b) => sum + b.xp, 0);
  const level = Math.floor(totalXp / 250) + 1;

  const visible = badges.filter((b) => {
    if (filter === 'unlocked') return b.unlocked;
    if (filter === 'locked') return !b.unlocked;
    return true;
  });

  return (
    <div className="space-y-6 animate-page-enter">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Achievements &amp; Study Milestones
          </span>
          <h1 className="font-display text-3xl font-bold text-ink-navy dark:text-dark-on-surface mt-0.5">
            Keep the rhythm going
          </h1>
        </div>

        <SegmentedControl<'all' | 'unlocked' | 'locked'>
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: `All (${badges.length})` },
            { value: 'unlocked', label: `Unlocked (${unlockedCount})` },
            { value: 'locked', label: `Locked (${badges.length - unlockedCount})` },
          ]}
        />
      </section>

      {/* Level Banner */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 bg-ink-navy text-white border-2 border-ink-navy rounded-md p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sun-yellow text-ink-navy text-xs font-bold">
                <Trophy className="w-3.5 h-3.5" />
                Level {level} Scholar
              </span>
              <h2 className="font-display text-2xl font-bold mt-3">
                {totalXp} XP earned across {unlockedCount} unlocked badges
              </h2>
            </div>
            <Award className="w-10 h-10 text-sun-yellow shrink-0" />
          </div>

          <div className="mt-5">
            <div className="flex justify-between text-xs font-mono opacity-85 mb-1.5 tabular-nums">
              <span>Level {level}</span>
              <span>{totalXp % 250} / 250 XP to Level {level + 1}</span>
            </div>
            <div className="h-3 rounded-full bg-white/15 border border-white/30 overflow-hidden">
              <div
                className="h-full bg-sun-yellow animate-progress-grow"
                style={{ width: `${Math.min(100, ((totalXp % 250) / 250) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-sun-yellow text-ink-navy border-2 border-ink-navy rounded-md p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider">
              Active streak
            </span>
            <Flame className="w-5 h-5" />
          </div>
          <div className="mt-4">
            <div className="font-mono text-4xl font-bold tabular-nums">
              {studyStreakDays} {studyStreakDays === 1 ? 'day' : 'days'}
            </div>
            <p className="text-xs mt-1 opacity-85">
              Complete 1 short session each day to keep your momentum alive.
            </p>
          </div>
        </div>
      </section>

      {/* Badges Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {visible.map((badge) => {
          const meta = SUBJECT_COLOR_META[badge.color];
          const pct = Math.min(100, Math.round((badge.progress / Math.max(1, badge.target)) * 100));
          return (
            <button
              key={badge.id}
              type="button"
              onClick={() => setSelected(badge)}
              className={cn(
                'text-left p-5 rounded-md border-2 border-ink-navy dark:border-dark-outline-variant transition-all card-interactive flex flex-col justify-between gap-4',
                badge.unlocked
                  ? 'bg-white dark:bg-dark-surface-container-low'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container opacity-80',
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={cn(
                      'w-11 h-11 rounded-DEFAULT border-2 border-ink-navy flex items-center justify-center',
                      badge.unlocked ? cn(meta.bg, meta.text) : 'bg-light-surface-variant text-ink-navy/50',
                    )}
                  >
                    {badge.unlocked ? (
                      <MaterialIcon name={badge.icon} filled className="text-xl" />
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                  </div>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface border border-ink-navy/20 tabular-nums">
                    +{badge.xp} XP
                  </span>
                </div>

                <h3 className="font-display font-bold text-base text-ink-navy dark:text-dark-on-surface mt-4">
                  {badge.title}
                </h3>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 leading-relaxed">
                  {badge.description}
                </p>
              </div>

              <div>
                <div className="flex justify-between font-mono text-[11px] mb-1 tabular-nums">
                  <span>{badge.unlocked ? 'Unlocked' : 'In progress'}</span>
                  <span>
                    {Math.min(badge.progress, badge.target)}/{badge.target}
                  </span>
                </div>
                <div className="h-2 rounded-full border border-ink-navy bg-light-surface-container overflow-hidden">
                  <div
                    className={cn('h-full', badge.unlocked ? meta.bg : 'bg-ink-navy/40')}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </section>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title ?? 'Badge'}
        subtitle={selected ? `${selected.category.toUpperCase()} · +${selected.xp} XP` : undefined}
      >
        {selected && (
          <div className="space-y-4">
            <p className="text-sm text-ink-navy dark:text-dark-on-surface">
              {selected.description}
            </p>
            <div className="p-3 rounded-DEFAULT border border-ink-navy/20 bg-light-surface-container-low dark:bg-dark-surface-container font-mono text-xs flex justify-between tabular-nums">
              <span>Status: {selected.unlocked ? 'Unlocked' : 'Locked'}</span>
              <span>
                Progress: {Math.min(selected.progress, selected.target)} / {selected.target}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
