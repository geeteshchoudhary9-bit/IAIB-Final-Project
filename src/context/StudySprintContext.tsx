import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { INITIAL_STATE, formatISODate } from '../data/seedData';
import { evaluateBadges } from '../utils/badges';
import {
  computeStudyStreak,
  getRollingWeekMinutes,
  getRollingWeekRecords,
  isValidRealDateISO,
  sortRecordsNewestFirst,
} from '../utils/formatters';
import { computeSmartAlerts, type SmartAlert } from '../utils/smartAlerts';
import type {
  CalendarEvent,
  FeatureRequestItem,
  StudentProfile,
  StudyBlock,
  StudyGoal,
  StudyRecord,
  StudySprintState,
  StudyTask,
  Subject,
  SupportTicket,
  ToastMessage,
  UserSettings,
} from '../types/studysprint';

const STORAGE_KEY = 'studysprint_unified_state_v1';

interface StudySprintContextValue {
  state: StudySprintState;
  sortedStudyRecords: StudyRecord[];
  weeklyStudyRecords: StudyRecord[];
  weeklyStudyMinutes: number;
  studyStreakDays: number;
  badges: StudySprintState['badges'];
  smartAlerts: SmartAlert[];
  toasts: ToastMessage[];
  unreadCount: number;
  totalStudyMinutes: number;
  completedTaskCount: number;
  primaryGoal: StudyGoal | undefined;
  addToast: (title: string, description?: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  toggleTask: (taskId: string) => void;
  addTask: (task: Omit<StudyTask, 'id'>) => void;
  deleteTask: (taskId: string) => void;
  addStudyRecord: (record: Omit<StudyRecord, 'id'>) => void;
  updateStudyRecord: (recordId: string, patch: Omit<StudyRecord, 'id'>) => void;
  deleteStudyRecord: (recordId: string) => void;
  addSubject: (subject: Omit<Subject, 'id' | 'objectives'>) => void;
  deleteSubject: (subjectId: string) => void;
  toggleSubjectObjective: (subjectId: string, objectiveId: string) => void;
  addSubjectObjective: (subjectId: string, text: string) => void;
  deleteSubjectObjective: (subjectId: string, objectiveId: string) => void;
  addStudyBlock: (block: Omit<StudyBlock, 'id'>) => void;
  toggleStudyBlock: (blockId: string) => void;
  deleteStudyBlock: (blockId: string) => void;
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  deleteEvent: (eventId: string) => void;
  toggleNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateProfile: (patch: Partial<StudentProfile>, options?: { silent?: boolean }) => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  resetSettings: () => void;
  updateGoal: (goalId: string, patch: Partial<StudyGoal>) => void;
  addTicket: (ticket: Omit<SupportTicket, 'id' | 'createdAt' | 'status'>) => void;
  toggleVoteFeature: (featureId: string) => void;
  addFeatureRequest: (item: Pick<FeatureRequestItem, 'title' | 'description' | 'tag'>) => void;
  resetAllData: () => void;
}

const StudySprintContext = createContext<StudySprintContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function loadState(): StudySprintState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<StudySprintState> | null;
    if (!parsed || typeof parsed !== 'object') return INITIAL_STATE;

    const seenRecordIds = new Set<string>();
    const validRecords = Array.isArray(parsed.studyRecords)
      ? parsed.studyRecords.filter((r): r is StudyRecord => {
          const validMode =
            r?.mode === 'pomodoro' || r?.mode === 'deep-work' || r?.mode === 'stopwatch';
          const ok =
            Boolean(r) &&
            typeof r.id === 'string' &&
            r.id.trim().length > 0 &&
            !seenRecordIds.has(r.id) &&
            typeof r.subjectId === 'string' &&
            typeof r.topic === 'string' &&
            r.topic.trim().length > 0 &&
            typeof r.dateISO === 'string' &&
            isValidRealDateISO(r.dateISO) &&
            validMode &&
            typeof r.durationMinutes === 'number' &&
            Number.isFinite(r.durationMinutes) &&
            r.durationMinutes > 0 &&
            typeof r.focusScore === 'number' &&
            Number.isFinite(r.focusScore) &&
            r.focusScore >= 1 &&
            r.focusScore <= 100 &&
            (r.confidence === undefined ||
              (Number.isInteger(r.confidence) && r.confidence >= 1 && r.confidence <= 5));
          if (ok) seenRecordIds.add(r.id);
          return ok;
        })
      : INITIAL_STATE.studyRecords;

    const validGoals = Array.isArray(parsed.goals)
      ? parsed.goals.filter(
          (g): g is StudyGoal =>
            Boolean(g) &&
            typeof g.id === 'string' &&
            typeof g.title === 'string' &&
            g.title.trim().length > 0 &&
            typeof g.targetMinutes === 'number' &&
            Number.isFinite(g.targetMinutes) &&
            g.targetMinutes > 0 &&
            typeof g.dueDateISO === 'string' &&
            isValidRealDateISO(g.dueDateISO),
        )
      : INITIAL_STATE.goals;

    const mergedTasks = Array.isArray(parsed.tasks) ? parsed.tasks : INITIAL_STATE.tasks;
    const mergedGoals = validGoals.length > 0 ? validGoals : INITIAL_STATE.goals;
    const mergedBadges = Array.isArray(parsed.badges) && parsed.badges.length > 0
      ? parsed.badges
      : INITIAL_STATE.badges;
    const todayISO = formatISODate(0);
    const liveStreak = computeStudyStreak(validRecords, todayISO);
    const liveBadges = evaluateBadges(
      mergedBadges,
      { studyRecords: validRecords, goals: mergedGoals, tasks: mergedTasks },
      todayISO,
    );

    return {
      ...INITIAL_STATE,
      ...parsed,
      profile: {
        ...INITIAL_STATE.profile,
        ...(parsed.profile ?? {}),
        streakDays: liveStreak,
      },
      settings: { ...INITIAL_STATE.settings, ...(parsed.settings ?? {}) },
      subjects: Array.isArray(parsed.subjects) && parsed.subjects.length > 0
        ? parsed.subjects
        : INITIAL_STATE.subjects,
      studyRecords: validRecords,
      goals: mergedGoals,
      tasks: mergedTasks,
      studyBlocks: Array.isArray(parsed.studyBlocks) ? parsed.studyBlocks : INITIAL_STATE.studyBlocks,
      events: Array.isArray(parsed.events) ? parsed.events : INITIAL_STATE.events,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : INITIAL_STATE.notifications,
      badges: liveBadges,
      tickets: Array.isArray(parsed.tickets) ? parsed.tickets : INITIAL_STATE.tickets,
      featureRequests: Array.isArray(parsed.featureRequests)
        ? parsed.featureRequests
        : INITIAL_STATE.featureRequests,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function StudySprintProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StudySprintState>(loadState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted iframe contexts
    }
  }, [state]);

  // Apply live appearance & accessibility classes on <html>
  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;

    const applyTheme = () => {
      const prefersDark = Boolean(mediaQuery?.matches);
      const isDark =
        state.settings.theme === 'dark' ||
        (state.settings.theme === 'system' && prefersDark);

      root.classList.toggle('dark', isDark);
      root.setAttribute('data-accent', state.settings.accent);
      root.classList.toggle('reduced-motion', state.settings.reducedMotion);
      root.classList.toggle('subtle-outlines', state.settings.subtleOutlines);
      root.classList.toggle('density-compact', state.settings.density === 'compact');
    };

    applyTheme();

    if (state.settings.theme === 'system' && mediaQuery) {
      mediaQuery.addEventListener('change', applyTheme);
      return () => mediaQuery.removeEventListener('change', applyTheme);
    }
  }, [
    state.settings.theme,
    state.settings.accent,
    state.settings.reducedMotion,
    state.settings.subtleOutlines,
    state.settings.density,
  ]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (title: string, description?: string, tone: ToastMessage['tone'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    [],
  );

  const toggleTask = useCallback((taskId: string) => {
    const todayISO = formatISODate(0);
    setState((prev) => {
      const tasks = prev.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t,
      );
      const badges = evaluateBadges(prev.badges, { ...prev, tasks }, todayISO);
      return { ...prev, tasks, badges };
    });
  }, []);

  const addTask = useCallback(
    (task: Omit<StudyTask, 'id'>) => {
      const id = makeId('task');
      const todayISO = formatISODate(0);
      setState((prev) => {
        const tasks = [{ ...task, id }, ...prev.tasks];
        const badges = evaluateBadges(prev.badges, { ...prev, tasks }, todayISO);
        return { ...prev, tasks, badges };
      });
      addToast('Task added', task.title, 'success');
    },
    [addToast],
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      const todayISO = formatISODate(0);
      setState((prev) => {
        const tasks = prev.tasks.filter((t) => t.id !== taskId);
        const badges = evaluateBadges(prev.badges, { ...prev, tasks }, todayISO);
        return { ...prev, tasks, badges };
      });
      addToast('Task removed', undefined, 'info');
    },
    [addToast],
  );

  const addStudyRecord = useCallback(
    (record: Omit<StudyRecord, 'id'>) => {
      const todayISO = formatISODate(0);
      const hasValidConfidence =
        record.confidence === undefined ||
        (Number.isInteger(record.confidence) && record.confidence >= 1 && record.confidence <= 5);
      if (
        !record.topic.trim() ||
        !record.subjectId.trim() ||
        !state.subjects.some((s) => s.id === record.subjectId) ||
        !isValidRealDateISO(record.dateISO) ||
        record.dateISO > todayISO ||
        !Number.isInteger(record.durationMinutes) ||
        record.durationMinutes <= 0 ||
        record.durationMinutes > 720 ||
        !Number.isInteger(record.focusScore) ||
        record.focusScore < 1 ||
        record.focusScore > 100 ||
        !hasValidConfidence
      ) {
        addToast('Invalid entry', 'Check subject, date, duration, focus, and confidence (1–5).', 'warning');
        return;
      }
      const id = makeId('rec');
      setState((prev) => {
        const studyRecords = [{ ...record, id, topic: record.topic.trim() }, ...prev.studyRecords];
        const liveStreak = computeStudyStreak(studyRecords, todayISO);
        const badges = evaluateBadges(prev.badges, { ...prev, studyRecords }, todayISO);
        const newNotif = {
          id: makeId('notif'),
          category: 'streaks' as const,
          title: `Logged ${record.durationMinutes}m focus session`,
          body: `${record.topic.trim()} added to your study log.`,
          timestampLabel: 'Just now',
          read: false,
          subjectId: record.subjectId,
          actionLabel: 'View analytics',
          actionRoute: '/analytics',
        };
        return {
          ...prev,
          profile: { ...prev.profile, streakDays: liveStreak },
          studyRecords,
          badges,
          notifications: [newNotif, ...prev.notifications],
        };
      });
      addToast('Session logged', `${record.durationMinutes}m added to ${record.topic.trim()}`, 'success');
    },
    [addToast, state.subjects],
  );

  const updateStudyRecord = useCallback(
    (recordId: string, patch: Omit<StudyRecord, 'id'>) => {
      const todayISO = formatISODate(0);
      const hasValidConfidence =
        patch.confidence === undefined ||
        (Number.isInteger(patch.confidence) && patch.confidence >= 1 && patch.confidence <= 5);
      if (
        !patch.topic.trim() ||
        !patch.subjectId.trim() ||
        !state.subjects.some((s) => s.id === patch.subjectId) ||
        !isValidRealDateISO(patch.dateISO) ||
        patch.dateISO > todayISO ||
        !Number.isInteger(patch.durationMinutes) ||
        patch.durationMinutes <= 0 ||
        patch.durationMinutes > 720 ||
        !Number.isInteger(patch.focusScore) ||
        patch.focusScore < 1 ||
        patch.focusScore > 100 ||
        !hasValidConfidence
      ) {
        addToast('Invalid entry', 'Check subject, date, duration, focus, and confidence (1–5).', 'warning');
        return;
      }
      if (!state.studyRecords.some((r) => r.id === recordId)) {
        addToast('Entry not found', 'This record no longer exists.', 'warning');
        return;
      }
      setState((prev) => {
        if (!prev.studyRecords.some((r) => r.id === recordId)) return prev;
        const studyRecords = prev.studyRecords.map((r) =>
          r.id === recordId ? { ...patch, id: recordId, topic: patch.topic.trim() } : r,
        );
        const liveStreak = computeStudyStreak(studyRecords, todayISO);
        const badges = evaluateBadges(prev.badges, { ...prev, studyRecords }, todayISO);
        return {
          ...prev,
          profile: { ...prev.profile, streakDays: liveStreak },
          studyRecords,
          badges,
        };
      });
      addToast('Entry updated', `${patch.topic.trim()} (${patch.durationMinutes}m)`, 'success');
    },
    [addToast, state.studyRecords, state.subjects],
  );

  const deleteStudyRecord = useCallback(
    (recordId: string) => {
      if (!state.studyRecords.some((r) => r.id === recordId)) {
        addToast('Entry not found', 'Nothing was deleted.', 'warning');
        return;
      }
      const todayISO = formatISODate(0);
      setState((prev) => {
        if (!prev.studyRecords.some((r) => r.id === recordId)) return prev;
        const studyRecords = prev.studyRecords.filter((r) => r.id !== recordId);
        const liveStreak = computeStudyStreak(studyRecords, todayISO);
        const badges = evaluateBadges(prev.badges, { ...prev, studyRecords }, todayISO);
        return {
          ...prev,
          profile: { ...prev.profile, streakDays: liveStreak },
          studyRecords,
          badges,
        };
      });
      addToast('Entry deleted', 'Totals, charts, streaks, and alerts updated.', 'info');
    },
    [addToast, state.studyRecords],
  );

  const addSubject = useCallback(
    (subject: Omit<Subject, 'id' | 'objectives'>) => {
      const id = makeId(subject.code.toLowerCase().replace(/[^a-z0-9]/g, '') || 'subj');
      setState((prev) => ({
        ...prev,
        subjects: [...prev.subjects, { ...subject, id, objectives: [] }],
        goals: prev.goals.map((g) => ({
          ...g,
          subjectIds: g.subjectIds.includes(id) ? g.subjectIds : [...g.subjectIds, id],
        })),
      }));
      addToast('Subject added', `${subject.code} — ${subject.name}`, 'success');
    },
    [addToast],
  );

  const deleteSubject = useCallback(
    (subjectId: string) => {
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.filter((s) => s.id !== subjectId),
        goals: prev.goals.map((g) => ({
          ...g,
          subjectIds: g.subjectIds.filter((id) => id !== subjectId),
        })),
      }));
      addToast('Subject removed', undefined, 'info');
    },
    [addToast],
  );

  const toggleSubjectObjective = useCallback((subjectId: string, objectiveId: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              objectives: s.objectives.map((o) =>
                o.id === objectiveId ? { ...o, done: !o.done } : o,
              ),
            }
          : s,
      ),
    }));
  }, []);

  const addSubjectObjective = useCallback((subjectId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId
          ? {
              ...s,
              objectives: [
                ...s.objectives,
                { id: makeId('obj'), text, done: false },
              ],
            }
          : s,
      ),
    }));
  }, []);

  const deleteSubjectObjective = useCallback((subjectId: string, objectiveId: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === subjectId
          ? { ...s, objectives: s.objectives.filter((o) => o.id !== objectiveId) }
          : s,
      ),
    }));
  }, []);

  const addStudyBlock = useCallback(
    (block: Omit<StudyBlock, 'id'>) => {
      setState((prev) => ({
        ...prev,
        studyBlocks: [...prev.studyBlocks, { ...block, id: makeId('blk') }],
      }));
      addToast('Study block scheduled', block.title, 'success');
    },
    [addToast],
  );

  const toggleStudyBlock = useCallback((blockId: string) => {
    setState((prev) => ({
      ...prev,
      studyBlocks: prev.studyBlocks.map((b) =>
        b.id === blockId ? { ...b, completed: !b.completed } : b,
      ),
    }));
  }, []);

  const deleteStudyBlock = useCallback((blockId: string) => {
    setState((prev) => ({
      ...prev,
      studyBlocks: prev.studyBlocks.filter((b) => b.id !== blockId),
    }));
  }, []);

  const addEvent = useCallback(
    (event: Omit<CalendarEvent, 'id'>) => {
      setState((prev) => ({
        ...prev,
        events: [...prev.events, { ...event, id: makeId('evt') }],
      }));
      addToast('Event added', event.title, 'success');
    },
    [addToast],
  );

  const deleteEvent = useCallback((eventId: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== eventId),
    }));
  }, []);

  const toggleNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: !n.read } : n,
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    addToast('All caught up', 'All alerts marked as read.', 'info');
  }, [addToast]);

  const updateProfile = useCallback(
    (patch: Partial<StudentProfile>, options?: { silent?: boolean }) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
      if (!options?.silent) {
        addToast('Profile updated', undefined, 'success');
      }
    },
    [addToast],
  );

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const resetSettings = useCallback(() => {
    setState((prev) => ({ ...prev, settings: INITIAL_STATE.settings }));
    addToast('Settings reset', 'Restored StudySprint defaults.', 'info');
  }, [addToast]);

  const updateGoal = useCallback(
    (goalId: string, patch: Partial<StudyGoal>) => {
      if (
        patch.targetMinutes !== undefined &&
        (!Number.isFinite(patch.targetMinutes) || patch.targetMinutes <= 0)
      ) {
        addToast('Invalid goal', 'Target hours must be greater than zero.', 'warning');
        return;
      }
      if (patch.dueDateISO !== undefined && !isValidRealDateISO(patch.dueDateISO)) {
        addToast('Invalid goal date', 'Choose a valid calendar due date.', 'warning');
        return;
      }
      const todayISO = formatISODate(0);
      setState((prev) => {
        const exists = prev.goals.some((g) => g.id === goalId);
        const goals = exists
          ? prev.goals.map((g) => (g.id === goalId ? { ...g, ...patch } : g))
          : [
              {
                id: goalId,
                title: patch.title ?? 'Weekly study goal',
                description: patch.description ?? '',
                targetMinutes: patch.targetMinutes ?? 360,
                period: patch.period ?? 'weekly',
                subjectIds: patch.subjectIds ?? prev.subjects.map((s) => s.id),
                dueDateISO: patch.dueDateISO ?? formatISODate(7),
              },
            ];
        const badges = evaluateBadges(prev.badges, { ...prev, goals }, todayISO);
        return { ...prev, goals, badges };
      });
      addToast('Goal saved', 'Dashboard progress and pace alerts updated.', 'success');
    },
    [addToast],
  );

  const addTicket = useCallback(
    (ticket: Omit<SupportTicket, 'id' | 'createdAt' | 'status'>) => {
      const next: SupportTicket = {
        ...ticket,
        id: `SS-${Math.floor(1000 + Math.random() * 9000)}`,
        createdAt: formatISODate(0),
        status: 'open',
      };
      setState((prev) => ({ ...prev, tickets: [next, ...prev.tickets] }));
      addToast('Support request sent', `Ticket ${next.id} logged locally.`, 'success');
    },
    [addToast],
  );

  const toggleVoteFeature = useCallback((featureId: string) => {
    setState((prev) => ({
      ...prev,
      featureRequests: prev.featureRequests.map((f) =>
        f.id === featureId
          ? { ...f, voted: !f.voted, votes: f.voted ? f.votes - 1 : f.votes + 1 }
          : f,
      ),
    }));
  }, []);

  const addFeatureRequest = useCallback(
    (item: Pick<FeatureRequestItem, 'title' | 'description' | 'tag'>) => {
      const next: FeatureRequestItem = {
        ...item,
        id: makeId('fr'),
        status: 'in-review',
        votes: 1,
        voted: true,
      };
      setState((prev) => ({
        ...prev,
        featureRequests: [next, ...prev.featureRequests],
      }));
      addToast('Feature idea posted', item.title, 'success');
    },
    [addToast],
  );

  const resetAllData = useCallback(() => {
    setState(INITIAL_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors in restricted contexts
    }
    addToast('Workspace reset', 'Restored minimal starter data.', 'info');
  }, [addToast]);

  const todayISO = formatISODate(0);

  const sortedStudyRecords = useMemo(
    () => sortRecordsNewestFirst(state.studyRecords),
    [state.studyRecords],
  );

  const weeklyStudyRecords = useMemo(
    () => getRollingWeekRecords(sortedStudyRecords, todayISO),
    [sortedStudyRecords, todayISO],
  );

  const weeklyStudyMinutes = useMemo(
    () => getRollingWeekMinutes(weeklyStudyRecords, todayISO),
    [weeklyStudyRecords, todayISO],
  );

  const studyStreakDays = useMemo(
    () => computeStudyStreak(state.studyRecords, todayISO),
    [state.studyRecords, todayISO],
  );

  const badges = useMemo(
    () => evaluateBadges(state.badges, state, todayISO),
    [state, todayISO],
  );

  const smartAlerts = useMemo(
    () => computeSmartAlerts(state, todayISO),
    [state, todayISO],
  );

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications],
  );

  const totalStudyMinutes = useMemo(
    () => state.studyRecords.reduce((sum, r) => sum + r.durationMinutes, 0),
    [state.studyRecords],
  );

  const completedTaskCount = useMemo(
    () => state.tasks.filter((t) => t.completed).length,
    [state.tasks],
  );

  const primaryGoal = state.goals[0];

  const value = useMemo<StudySprintContextValue>(
    () => ({
      state,
      sortedStudyRecords,
      weeklyStudyRecords,
      weeklyStudyMinutes,
      studyStreakDays,
      badges,
      smartAlerts,
      toasts,
      unreadCount,
      totalStudyMinutes,
      completedTaskCount,
      primaryGoal,
      addToast,
      dismissToast,
      toggleTask,
      addTask,
      deleteTask,
      addStudyRecord,
      updateStudyRecord,
      deleteStudyRecord,
      addSubject,
      deleteSubject,
      toggleSubjectObjective,
      addSubjectObjective,
      deleteSubjectObjective,
      addStudyBlock,
      toggleStudyBlock,
      deleteStudyBlock,
      addEvent,
      deleteEvent,
      toggleNotificationRead,
      markAllNotificationsRead,
      updateProfile,
      updateSettings,
      resetSettings,
      updateGoal,
      addTicket,
      toggleVoteFeature,
      addFeatureRequest,
      resetAllData,
    }),
    [
      state,
      sortedStudyRecords,
      weeklyStudyRecords,
      weeklyStudyMinutes,
      studyStreakDays,
      badges,
      smartAlerts,
      toasts,
      unreadCount,
      totalStudyMinutes,
      completedTaskCount,
      primaryGoal,
      addToast,
      dismissToast,
      toggleTask,
      addTask,
      deleteTask,
      addStudyRecord,
      updateStudyRecord,
      deleteStudyRecord,
      addSubject,
      deleteSubject,
      toggleSubjectObjective,
      addSubjectObjective,
      deleteSubjectObjective,
      addStudyBlock,
      toggleStudyBlock,
      deleteStudyBlock,
      addEvent,
      deleteEvent,
      toggleNotificationRead,
      markAllNotificationsRead,
      updateProfile,
      updateSettings,
      resetSettings,
      updateGoal,
      addTicket,
      toggleVoteFeature,
      addFeatureRequest,
      resetAllData,
    ],
  );

  return (
    <StudySprintContext.Provider value={value}>
      {children}
    </StudySprintContext.Provider>
  );
}

export function useStudySprint(): StudySprintContextValue {
  const ctx = useContext(StudySprintContext);
  if (!ctx) throw new Error('useStudySprint must be used inside StudySprintProvider');
  return ctx;
}
