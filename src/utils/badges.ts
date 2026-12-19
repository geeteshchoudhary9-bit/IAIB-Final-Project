import type { BadgeItem, StudyGoal, StudyRecord, StudyTask } from '../types/studysprint';
import { computeStudyStreak, getRollingWeekMinutes, isValidRealDateISO } from './formatters';

export interface BadgeEvaluationInput {
  studyRecords: StudyRecord[];
  goals: StudyGoal[];
  tasks: StudyTask[];
}

/**
 * Central pure badge-eligibility evaluator.
 * Recomputes progress, target, and unlocked status from real activity every time state changes.
 * Prevents hardcoded, duplicate, or stale badge awards.
 */
export function evaluateBadges(
  badges: BadgeItem[],
  input: BadgeEvaluationInput,
  todayISO: string,
): BadgeItem[] {
  const validRecords = input.studyRecords.filter(
    (r) =>
      isValidRealDateISO(r.dateISO) &&
      (!isValidRealDateISO(todayISO) || r.dateISO <= todayISO) &&
      Number.isFinite(r.durationMinutes) &&
      r.durationMinutes > 0,
  );
  const streakDays = computeStudyStreak(validRecords, todayISO);
  const weeklyMinutes = getRollingWeekMinutes(validRecords, todayISO);
  const primaryGoalTarget =
    input.goals[0] && Number.isFinite(input.goals[0].targetMinutes) && input.goals[0].targetMinutes > 0
      ? input.goals[0].targetMinutes
      : 0;
  const completedTasks = input.tasks.filter((t) => t.completed).length;

  const seenIds = new Set<string>();
  return badges
    .filter((badge) => {
      if (seenIds.has(badge.id)) return false;
      seenIds.add(badge.id);
      return true;
    })
    .map((badge) => {
      switch (badge.id) {
        case 'b-1': {
          const progress = validRecords.length;
          return { ...badge, progress, target: 1, unlocked: progress >= 1 };
        }
        case 'b-2': {
          const target = 5;
          return { ...badge, progress: streakDays, target, unlocked: streakDays >= target };
        }
        case 'b-3': {
          const target = primaryGoalTarget > 0 ? primaryGoalTarget : badge.target || 360;
          const unlocked = primaryGoalTarget > 0 && weeklyMinutes >= primaryGoalTarget;
          return { ...badge, progress: weeklyMinutes, target, unlocked };
        }
        case 'b-4': {
          const totalTasks = input.tasks.length;
          const target = Math.max(1, totalTasks);
          return {
            ...badge,
            progress: completedTasks,
            target,
            unlocked: totalTasks > 0 && completedTasks >= totalTasks,
          };
        }
        default:
          return badge;
      }
    });
}
