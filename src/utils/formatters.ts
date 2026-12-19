export function formatMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatStopwatch(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatMinutesCompact(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function formatHoursDecimal(minutes: number): string {
  return (minutes / 60).toFixed(1);
}

export function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatWeekdayShort(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return '';
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function getMonthGridDates(year: number, monthIndex: number): string[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
  const startDate = new Date(year, monthIndex, 1 - startOffset);
  const out: string[] = [];
  for (let i = 0; i < 42; i++) {
    const cur = new Date(startDate);
    cur.setDate(startDate.getDate() + i);
    const y = cur.getFullYear();
    const m = String(cur.getMonth() + 1).padStart(2, '0');
    const day = String(cur.getDate()).padStart(2, '0');
    out.push(`${y}-${m}-${day}`);
  }
  return out;
}

export function getWeekDates(anchorISO: string): string[] {
  const [y, m, d] = anchorISO.split('-').map(Number);
  const base = new Date(y, (m || 1) - 1, d || 1);
  const mondayOffset = (base.getDay() + 6) % 7;
  const monday = new Date(base);
  monday.setDate(base.getDate() - mondayOffset);
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(monday);
    cur.setDate(monday.getDate() + i);
    const cy = cur.getFullYear();
    const cm = String(cur.getMonth() + 1).padStart(2, '0');
    const cd = String(cur.getDate()).padStart(2, '0');
    dates.push(`${cy}-${cm}-${cd}`);
  }
  return dates;
}

/**
 * Validates that a string is a real YYYY-MM-DD calendar date.
 * Rejects malformed strings and impossible dates like 2026-02-30 or 2026-13-01.
 */
export function isValidRealDateISO(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

export function diffDaysFromISO(fromISO: string, toISO: string): number {
  const [fy, fm, fd] = fromISO.split('-').map(Number);
  const [ty, tm, td] = toISO.split('-').map(Number);
  const fromUTC = Date.UTC(fy, (fm || 1) - 1, fd || 1);
  const toUTC = Date.UTC(ty, (tm || 1) - 1, td || 1);
  return Math.round((toUTC - fromUTC) / (1000 * 60 * 60 * 24));
}

export function sortRecordsNewestFirst<T extends { dateISO: string; id: string }>(
  records: T[],
): T[] {
  return [...records].sort((a, b) => {
    if (a.dateISO !== b.dateISO) return b.dateISO.localeCompare(a.dateISO);
    return b.id.localeCompare(a.id);
  });
}

/**
 * Calculates goal completion percentage clamped to [0, 100] with 1-decimal precision
 * so fractional milestones like 45 / 600 render accurately as 7.5% instead of 8%.
 */
export function computeGoalPercent(loggedMinutes: number, targetMinutes: number): number {
  if (!Number.isFinite(loggedMinutes) || !Number.isFinite(targetMinutes)) return 0;
  if (loggedMinutes <= 0 || targetMinutes <= 0) return 0;
  const raw = (loggedMinutes / targetMinutes) * 100;
  return Math.min(100, Number(raw.toFixed(1)));
}

/**
 * Formats minutes as clean decimal hours without trailing zeros (e.g., 420 -> "7", 390 -> "6.5", 45 -> "0.75").
 */
export function formatHoursClean(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return '0';
  const hrs = minutes / 60;
  return Number(hrs.toFixed(2)).toString();
}

/**
 * Rolling 7-calendar-day window: includes today and the previous 6 calendar days.
 * Excludes records older than 7 days, future-dated records, and invalid dates.
 */
export function getRollingWeekRecords<T extends { dateISO: string }>(
  records: T[],
  todayISO: string,
): T[] {
  if (!isValidRealDateISO(todayISO)) return [];
  return records.filter((rec) => {
    if (!isValidRealDateISO(rec.dateISO)) return false;
    const daysAgo = diffDaysFromISO(rec.dateISO, todayISO);
    return daysAgo >= 0 && daysAgo <= 6;
  });
}

export function getRollingWeekMinutes<T extends { dateISO: string; durationMinutes: number }>(
  records: T[],
  todayISO: string,
): number {
  return getRollingWeekRecords(records, todayISO).reduce(
    (sum, rec) => sum + (Number.isFinite(rec.durationMinutes) && rec.durationMinutes > 0 ? rec.durationMinutes : 0),
    0,
  );
}

export interface WeakestSubjectSummary<S extends { id: string }> {
  lowestAvg: number | null;
  subjects: S[];
  averages: Array<{ subject: S; avg: number; count: number }>;
}

/**
 * Finds the weakest subject(s) strictly from recorded valid confidence ratings (1-5).
 * Subjects with no confidence records are excluded rather than treated as weakest.
 * Ties for the lowest average confidence are returned transparently.
 */
export function computeWeakestSubjects<
  S extends { id: string },
  R extends { subjectId: string; dateISO: string; confidence?: number },
>(subjects: S[], records: R[], todayISO: string): WeakestSubjectSummary<S> {
  const validPast = records.filter(
    (r) =>
      isValidRealDateISO(r.dateISO) &&
      (!isValidRealDateISO(todayISO) || r.dateISO <= todayISO) &&
      typeof r.confidence === 'number' &&
      Number.isInteger(r.confidence) &&
      r.confidence >= 1 &&
      r.confidence <= 5,
  );

  const averages = subjects
    .map((subject) => {
      const rated = validPast.filter((r) => r.subjectId === subject.id);
      if (rated.length === 0) return null;
      const sum = rated.reduce((acc, r) => acc + (r.confidence as number), 0);
      const avg = Number((sum / rated.length).toFixed(2));
      return { subject, avg, count: rated.length };
    })
    .filter((entry): entry is { subject: S; avg: number; count: number } => entry !== null)
    .sort((a, b) => a.avg - b.avg);

  if (averages.length === 0) {
    return { lowestAvg: null, subjects: [], averages: [] };
  }

  const lowestAvg = averages[0].avg;
  const tied = averages.filter((entry) => entry.avg === lowestAvg).map((entry) => entry.subject);
  return { lowestAvg, subjects: tied, averages };
}

/**
 * Shifts a YYYY-MM-DD local calendar date string by deltaDays without DST drift.
 */
export function shiftISODate(iso: string, deltaDays: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const utc = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + deltaDays));
  const uy = utc.getUTCFullYear();
  const um = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const ud = String(utc.getUTCDate()).padStart(2, '0');
  return `${uy}-${um}-${ud}`;
}

/**
 * Computes consecutive daily study streak strictly from valid non-future study record dates.
 * If today has no session yet, yesterday still keeps the active streak alive.
 * If neither today nor yesterday has a session, returns 0 (streak broken).
 */
export function computeStudyStreak<
  R extends { dateISO: string; durationMinutes: number },
>(records: R[], todayISO: string): number {
  if (!isValidRealDateISO(todayISO)) return 0;
  const activeDates = new Set<string>();
  for (const r of records) {
    if (
      isValidRealDateISO(r.dateISO) &&
      r.dateISO <= todayISO &&
      Number.isFinite(r.durationMinutes) &&
      r.durationMinutes > 0
    ) {
      activeDates.add(r.dateISO);
    }
  }

  let cursor = activeDates.has(todayISO)
    ? todayISO
    : activeDates.has(shiftISODate(todayISO, -1))
      ? shiftISODate(todayISO, -1)
      : null;

  if (!cursor) return 0;

  let streak = 0;
  while (activeDates.has(cursor)) {
    streak += 1;
    cursor = shiftISODate(cursor, -1);
  }
  return streak;
}

