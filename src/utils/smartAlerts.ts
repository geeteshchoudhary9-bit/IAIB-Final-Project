import type { StudySprintState } from '../types/studysprint';
import {
  diffDaysFromISO,
  formatHoursClean,
  formatMinutesCompact,
  formatShortDate,
  getRollingWeekMinutes,
  getRollingWeekRecords,
  isValidRealDateISO,
  sortRecordsNewestFirst,
} from './formatters';

export type SmartAlertTone = 'cobalt' | 'sun' | 'coral' | 'kelly';

export interface SmartAlert {
  id: string;
  tone: SmartAlertTone;
  badge: string;
  title: string;
  message: string;
  actionLabel?: string;
  actionRoute?: string;
  metricLabel?: string;
}

/**
 * Pure dynamic smart-alert engine (F6).
 * Every message recalculates immediately when studyRecords, goals, subjects, or tasks change.
 * Evaluates calendar dates using valid non-future records and a rolling 7-day weekly window.
 */
export function computeSmartAlerts(
  state: StudySprintState,
  todayISO: string,
): SmartAlert[] {
  const alerts: SmartAlert[] = [];
  const validPastSorted = sortRecordsNewestFirst(
    state.studyRecords.filter(
      (r) =>
        isValidRealDateISO(r.dateISO) &&
        (!isValidRealDateISO(todayISO) || r.dateISO <= todayISO) &&
        Number.isFinite(r.durationMinutes) &&
        r.durationMinutes > 0,
    ),
  );
  const rollingWeekRecords = getRollingWeekRecords(validPastSorted, todayISO);
  const weeklyLoggedMins = getRollingWeekMinutes(validPastSorted, todayISO);
  const primaryGoal = state.goals[0];

  // 1. ALERT B (DATE-BASED): Weekly goal remaining hours using rolling 7-calendar-day total
  if (primaryGoal && Number.isFinite(primaryGoal.targetMinutes) && primaryGoal.targetMinutes > 0) {
    const remainingMins = Math.max(0, primaryGoal.targetMinutes - weeklyLoggedMins);
    const daysLeft = isValidRealDateISO(primaryGoal.dueDateISO)
      ? diffDaysFromISO(todayISO, primaryGoal.dueDateISO)
      : 0;

    if (remainingMins === 0) {
      const surplus = weeklyLoggedMins - primaryGoal.targetMinutes;
      alerts.push({
        id: 'alert-goal-pace',
        tone: 'kelly',
        badge: 'Goal reached',
        title: `You hit "${primaryGoal.title}"`,
        message:
          surplus > 0
            ? `${formatHoursClean(weeklyLoggedMins)} hours logged in the last 7 days — you're ${formatHoursClean(surplus)} ${surplus === 60 ? 'hour' : 'hours'} ahead of target.`
            : `Exact target reached (${formatHoursClean(primaryGoal.targetMinutes)} hours in the last 7 days). Raise your goal or log bonus review.`,
        metricLabel: '100%',
        actionLabel: 'Edit goal',
        actionRoute: '/analytics',
      });
    } else if (daysLeft < 0) {
      const remainingHrsStr = formatHoursClean(remainingMins);
      const unit = remainingMins === 60 ? 'hour' : 'hours';
      alerts.push({
        id: 'alert-goal-pace',
        tone: 'coral',
        badge: 'Past deadline',
        title: `You're ${remainingHrsStr} ${unit} short of this week's target.`,
        message: `Goal deadline passed ${Math.abs(daysLeft)} day${Math.abs(daysLeft) === 1 ? '' : 's'} ago. Extend the due date or adjust your target.`,
        metricLabel: `${remainingHrsStr}h left`,
        actionLabel: 'Update goal',
        actionRoute: '/',
      });
    } else {
      const remainingHrsStr = formatHoursClean(remainingMins);
      const unit = remainingMins === 60 ? 'hour' : 'hours';
      const effectiveDays = Math.max(1, daysLeft);
      const dailyNeeded = Math.ceil(remainingMins / effectiveDays);
      alerts.push({
        id: 'alert-goal-pace',
        tone: daysLeft <= 2 ? 'coral' : 'cobalt',
        badge: 'Weekly goal',
        title: `You're ${remainingHrsStr} ${unit} short of this week's target.`,
        message:
          daysLeft === 0
            ? `Due today (${formatShortDate(primaryGoal.dueDateISO)}). Aim for ${formatMinutesCompact(remainingMins)} today to reach ${formatHoursClean(primaryGoal.targetMinutes)}h.`
            : `Aim for ${formatMinutesCompact(dailyNeeded)}/day across ${daysLeft} day${daysLeft === 1 ? '' : 's'} (due ${formatShortDate(primaryGoal.dueDateISO)}).`,
        metricLabel: `${remainingHrsStr}h left`,
        actionLabel: 'Start sprint',
        actionRoute: '/focus',
      });
    }
  }

  // 2. ALERT A (DATE-BASED): Per-subject 3-day inactivity & unstudied-subject reminder
  const inactiveSubjects = state.subjects
    .map((subject) => {
      const latestForSub = validPastSorted.find((r) => r.subjectId === subject.id);
      if (!latestForSub) {
        return { subject, daysInactive: null as number | null, lastDateISO: null as string | null };
      }
      return {
        subject,
        daysInactive: diffDaysFromISO(latestForSub.dateISO, todayISO),
        lastDateISO: latestForSub.dateISO,
      };
    })
    .filter((entry) => entry.daysInactive === null || entry.daysInactive >= 3)
    .sort((a, b) => {
      if (a.daysInactive !== null && b.daysInactive !== null) return b.daysInactive - a.daysInactive;
      if (a.daysInactive !== null) return -1;
      if (b.daysInactive !== null) return 1;
      return a.subject.name.localeCompare(b.subject.name);
    });

  if (validPastSorted.length > 0 && inactiveSubjects.length > 0) {
    const overdue = inactiveSubjects[0];
    if (overdue.daysInactive !== null && overdue.lastDateISO) {
      const dayWord = overdue.daysInactive === 1 ? 'day' : 'days';
      alerts.push({
        id: `alert-subject-inactive-${overdue.subject.id}`,
        tone: 'sun',
        badge: 'Revise reminder',
        title: `Revise ${overdue.subject.name} (${overdue.daysInactive} ${dayWord} inactive)`,
        message: `You haven't studied ${overdue.subject.name} for ${overdue.daysInactive} ${dayWord}. Time to revise it!`,
        metricLabel: `${overdue.daysInactive}d gap`,
        actionLabel: 'Start sprint',
        actionRoute: '/focus',
      });
    } else {
      alerts.push({
        id: `alert-subject-inactive-${overdue.subject.id}`,
        tone: 'sun',
        badge: 'Not started',
        title: `Revise ${overdue.subject.name} — no sessions yet`,
        message: `No previous study record found for ${overdue.subject.name}. Log a short session to start tracking progress across all subjects.`,
        metricLabel: 'No logs',
        actionLabel: 'Start sprint',
        actionRoute: '/focus',
      });
    }
  }

  // 3. DATE-BASED: Overall study inactivity & streak detector
  if (validPastSorted.length === 0) {
    alerts.push({
      id: 'alert-inactivity',
      tone: 'sun',
      badge: 'Get started',
      title: 'No study sessions recorded yet',
      message: 'Add your first study entry today to activate pacing charts, weakest-subject tracking, and weekly goal targets.',
      metricLabel: '0 logs',
      actionLabel: 'Add entry',
      actionRoute: '/analytics',
    });
  } else {
    const latest = validPastSorted[0];
    const daysSinceLast = diffDaysFromISO(latest.dateISO, todayISO);
    const todayMins = validPastSorted
      .filter((r) => r.dateISO === todayISO)
      .reduce((s, r) => s + r.durationMinutes, 0);

    if (daysSinceLast <= 0) {
      alerts.push({
        id: 'alert-inactivity',
        tone: 'kelly',
        badge: 'Active today',
        title: `Momentum locked in (${formatMinutesCompact(todayMins)} today)`,
        message: `Latest entry "${latest.topic}" logged on ${formatShortDate(latest.dateISO)}. Keep your streak moving steadily.`,
        metricLabel: `${formatMinutesCompact(todayMins)}`,
        actionLabel: 'View history',
        actionRoute: '/analytics',
      });
    } else if (daysSinceLast === 1) {
      alerts.push({
        id: 'alert-inactivity',
        tone: 'sun',
        badge: 'Daily check-in',
        title: 'No session logged yet today',
        message: `Your last study record was yesterday (${formatShortDate(latest.dateISO)}). Log a quick 25m sprint today to keep your rhythm going.`,
        metricLabel: '1d gap',
        actionLabel: 'Start 25m sprint',
        actionRoute: '/focus',
      });
    } else {
      alerts.push({
        id: 'alert-inactivity',
        tone: 'coral',
        badge: 'Inactive period',
        title: `${daysSinceLast} days since your last session`,
        message: `Last recorded study was on ${formatShortDate(latest.dateISO)} ("${latest.topic}"). A short 20m review block can restart your streak.`,
        metricLabel: `${daysSinceLast}d inactive`,
        actionLabel: 'Restart now',
        actionRoute: '/focus',
      });
    }
  }

  // 4. SUBJECT BALANCE INSIGHT (rolling 7-day window)
  if (state.subjects.length >= 2 && rollingWeekRecords.length > 0) {
    const totals = state.subjects
      .map((s) => ({
        subject: s,
        minutes: rollingWeekRecords
          .filter((r) => r.subjectId === s.id)
          .reduce((sum, r) => sum + r.durationMinutes, 0),
      }))
      .sort((a, b) => b.minutes - a.minutes);

    const top = totals[0];
    const bottom = totals[totals.length - 1];
    const totalAll = totals.reduce((sum, t) => sum + t.minutes, 0);

    if (totalAll > 0 && top.minutes >= bottom.minutes * 1.6 && top.minutes - bottom.minutes >= 30) {
      const share = Math.round((top.minutes / totalAll) * 100);
      alerts.push({
        id: 'alert-balance',
        tone: 'sun',
        badge: 'Subject balance',
        title: `${bottom.subject.code} needs attention next`,
        message: `${top.subject.code} holds ${share}% of your last 7 days (${formatMinutesCompact(top.minutes)} vs ${formatMinutesCompact(bottom.minutes)} for ${bottom.subject.code}).`,
        metricLabel: `${share}% skew`,
        actionLabel: 'Schedule block',
        actionRoute: '/planner',
      });
    }
  }

  // 5. DATE-BASED: Due-today or overdue incomplete task alert
  const pendingDueSoon = state.tasks
    .filter((t) => !t.completed && isValidRealDateISO(t.dueDateISO))
    .map((t) => ({ task: t, daysUntil: diffDaysFromISO(todayISO, t.dueDateISO) }))
    .filter(({ daysUntil }) => daysUntil <= 0)
    .sort((a, b) => a.daysUntil - b.daysUntil);

  if (pendingDueSoon.length > 0) {
    const urgent = pendingDueSoon[0];
    alerts.push({
      id: 'alert-task-due',
      tone: 'coral',
      badge: urgent.daysUntil < 0 ? 'Task overdue' : 'Due today',
      title: `${pendingDueSoon.length} sprint task${pendingDueSoon.length === 1 ? '' : 's'} need attention`,
      message: `Next up: "${urgent.task.title}" (${urgent.task.estimatedMinutes}m estimated, due ${formatShortDate(urgent.task.dueDateISO)}).`,
      metricLabel: `${urgent.task.estimatedMinutes}m`,
      actionLabel: 'Open planner',
      actionRoute: '/planner',
    });
  }

  return alerts;
}
