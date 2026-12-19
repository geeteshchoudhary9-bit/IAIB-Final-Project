import type { StudySprintState, SubjectColor } from '../types/studysprint';

// Original avatar URL preserved from supplied Stitch exports (zip 3 / zip 5)
export const DEFAULT_AVATAR_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrD79iGb6yYVhT26ESbsztauTXLWLEfyTeV7IFjGGVNRoplYy-e4XsWQ7ld2UALGpMzgf31J96pTCMM5jb8qHkElaOMeDO8k8w9uc8HEmI0ccGEoIrUHCufsonZtkEAgQ8upEX4nuarl75kbIW8QPV9cyzZB8_c6JxPXR9BALfxV-Tei_0lT3ETKCH4Geh2gh8ZdDqfNQ_qNDt5ltENMWu3XW4MYtiLUvvQClv0prbB_lCkA8xW6M8As5Q';

export function formatISODate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const SUBJECT_COLOR_META: Record<
  SubjectColor,
  {
    bg: string;
    softBg: string;
    text: string;
    badgeText: string;
    border: string;
    hex: string;
    label: string;
  }
> = {
  cobalt: {
    bg: 'bg-cobalt-shape',
    softBg: 'bg-light-surface-container-high dark:bg-dark-surface-container-high',
    text: 'text-white',
    badgeText: 'text-cobalt-shape dark:text-dark-primary',
    border: 'border-cobalt-shape',
    hex: '#1D4ED8',
    label: 'Cobalt',
  },
  kelly: {
    bg: 'bg-kelly-green',
    softBg: 'bg-[#DCFCE7] dark:bg-[#052E16]',
    text: 'text-white',
    badgeText: 'text-[#15803D] dark:text-[#86EFAC]',
    border: 'border-kelly-green',
    hex: '#16A34A',
    label: 'Kelly Green',
  },
  sun: {
    bg: 'bg-sun-yellow',
    softBg: 'bg-[#FEF3C7] dark:bg-[#3F2E00]',
    text: 'text-ink-navy',
    badgeText: 'text-[#785A00] dark:text-[#FFCA45]',
    border: 'border-sun-yellow',
    hex: '#FDC425',
    label: 'Sun Yellow',
  },
  coral: {
    bg: 'bg-coral-shape',
    softBg: 'bg-[#FEE2E2] dark:bg-[#450A0A]',
    text: 'text-white',
    badgeText: 'text-[#B91C1C] dark:text-[#FCA5A5]',
    border: 'border-coral-shape',
    hex: '#EF4444',
    label: 'Coral Red',
  },
};

export const INITIAL_STATE: StudySprintState = {
  profile: {
    name: 'Maya Lin',
    email: 'maya.lin@university.edu',
    university: 'State University',
    major: 'Computer Science & Biology',
    year: 'Junior (Class of 2027)',
    term: 'Fall 2026',
    gpa: '3.84',
    location: 'Boston, MA',
    bio: 'Balancing algorithms problem sets with cell biology lab prep using steady 45-minute study sprints.',
    avatarUrl: DEFAULT_AVATAR_URL,
    streakDays: 3,
    studyWindow: 'morning',
    preferredBlockMinutes: 45,
    dailyTargetMinutes: 90,
  },

  // Minimal seed data per brief: 2 subjects
  subjects: [
    {
      id: 'cs301',
      code: 'CS 301',
      name: 'Algorithms & Complexity',
      instructor: 'Dr. Alan Ortiz',
      credits: 4,
      targetHoursPerWeek: 4,
      color: 'cobalt',
      room: 'Engineering 204',
      progress: 68,
      objectives: [
        { id: 'obj-1', text: 'Trace memoization recursion tree', done: true },
        { id: 'obj-2', text: 'Implement bottom-up DP table', done: false },
      ],
    },
    {
      id: 'bio210',
      code: 'BIO 210',
      name: 'Cell Biology',
      instructor: 'Prof. Nadia Patel',
      credits: 4,
      targetHoursPerWeek: 2,
      color: 'kelly',
      room: 'Science Hall 118',
      progress: 76,
      objectives: [
        { id: 'obj-3', text: 'Outline mitosis checkpoint signals', done: false },
      ],
    },
  ],

  // Minimal seed data per brief: 3 study records (total = 155 min)
  studyRecords: [
    {
      id: 'rec-1',
      subjectId: 'cs301',
      topic: 'Dynamic programming practice',
      dateISO: formatISODate(0),
      durationMinutes: 50,
      mode: 'pomodoro',
      focusScore: 92,
      confidence: 4,
      notes: 'Completed knapsack and coin change recurrences cleanly.',
    },
    {
      id: 'rec-2',
      subjectId: 'bio210',
      topic: 'Mitosis & cell cycle notes',
      dateISO: formatISODate(-1),
      durationMinutes: 45,
      mode: 'deep-work',
      focusScore: 88,
      confidence: 2,
      notes: 'Built summary diagram for G1, S, G2, and M phases.',
    },
    {
      id: 'rec-3',
      subjectId: 'cs301',
      topic: 'Graph traversal problem set',
      dateISO: formatISODate(-2),
      durationMinutes: 60,
      mode: 'stopwatch',
      focusScore: 85,
      confidence: 3,
      notes: 'Compared BFS shortest path against DFS topological sort.',
    },
  ],

  // Minimal seed data per brief: 1 goal
  goals: [
    {
      id: 'goal-1',
      title: 'Complete 6 focused study hours this week',
      description: 'Keep steady momentum across CS 301 and BIO 210 with zero late-night cramming.',
      targetMinutes: 360,
      period: 'weekly',
      subjectIds: ['cs301', 'bio210'],
      dueDateISO: formatISODate(4),
    },
  ],

  // Minimal seed data per brief: 3 tasks
  tasks: [
    {
      id: 'task-1',
      subjectId: 'cs301',
      title: 'Finish DP memoization worksheet',
      dueLabel: 'Today, 6:00 PM',
      dueDateISO: formatISODate(0),
      estimatedMinutes: 45,
      priority: 'high',
      completed: false,
    },
    {
      id: 'task-2',
      subjectId: 'bio210',
      title: 'Summarize Chapter 7 flashcards',
      dueLabel: 'Tomorrow, 11:00 AM',
      dueDateISO: formatISODate(1),
      estimatedMinutes: 30,
      priority: 'medium',
      completed: false,
    },
    {
      id: 'task-3',
      subjectId: 'cs301',
      title: 'Review BFS & DFS lecture slides',
      dueLabel: 'Today, 9:30 AM',
      dueDateISO: formatISODate(0),
      estimatedMinutes: 35,
      priority: 'low',
      completed: true,
    },
  ],

  // Derived schedule blocks linked strictly to the 2 seeded subjects
  studyBlocks: [
    {
      id: 'blk-1',
      subjectId: 'cs301',
      title: 'DP memoization worksheet',
      dateISO: formatISODate(0),
      startHour: '09:00',
      durationMinutes: 60,
      type: 'deep-work',
      completed: true,
      notes: 'Focus on base cases before optimizing memory.',
    },
    {
      id: 'blk-2',
      subjectId: 'bio210',
      title: 'Chapter 7 active recall',
      dateISO: formatISODate(0),
      startHour: '14:00',
      durationMinutes: 45,
      type: 'review',
      completed: false,
      notes: 'Quiz self on cyclin-CDK regulation.',
    },
  ],

  events: [
    {
      id: 'evt-1',
      subjectId: 'cs301',
      title: 'Algorithms Problem Set Due',
      dateISO: formatISODate(2),
      startTime: '23:59',
      endTime: '23:59',
      location: 'Online portal',
      category: 'deadline',
      notes: 'Submit PDF write-up and annotated pseudocode.',
    },
    {
      id: 'evt-2',
      subjectId: 'bio210',
      title: 'Cell Biology Lab Quiz',
      dateISO: formatISODate(4),
      startTime: '10:00',
      endTime: '10:45',
      location: 'Science Hall 118',
      category: 'exam',
      notes: 'Covers microscopy prep and mitosis stages.',
    },
  ],

  notifications: [
    {
      id: 'notif-1',
      category: 'deadlines',
      title: 'CS 301 worksheet due today',
      body: 'Finish DP memoization worksheet (45m estimated) before 6:00 PM.',
      timestampLabel: '20m ago',
      read: false,
      subjectId: 'cs301',
      actionLabel: 'Start focus block',
      actionRoute: '/focus',
    },
    {
      id: 'notif-2',
      category: 'streaks',
      title: '3-day study streak active',
      body: 'Sample activity spans the last 3 consecutive days. Log new sessions to grow your streak.',
      timestampLabel: '2h ago',
      read: false,
      subjectId: 'cs301',
      actionLabel: 'View progress',
      actionRoute: '/achievements',
    },
    {
      id: 'notif-3',
      category: 'reminders',
      title: 'BIO 210 review block at 2:00 PM',
      body: 'Chapter 7 active recall is scheduled for 45 minutes.',
      timestampLabel: 'Yesterday',
      read: true,
      subjectId: 'bio210',
      actionLabel: 'Open planner',
      actionRoute: '/planner',
    },
  ],

  settings: {
    theme: 'light',
    accent: 'cobalt',
    density: 'comfortable',
    reducedMotion: false,
    subtleOutlines: false,
    pomodoroMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    autoStartBreaks: true,
    soundEnabled: true,
    dailyTargetHours: 1.5,
    weekStartsMonday: true,
    showWeekendColumns: true,
    quietHoursStart: '22:00',
    quietHoursEnd: '07:00',
    emailDigest: true,
    pushReminders: true,
    streakAlerts: true,
    deadlineAlerts: true,
    shareAnalytics: false,
    localBackupOnly: true,
  },

  badges: [
    {
      id: 'b-1',
      title: 'First Sprint',
      description: 'Complete your first focused study session.',
      category: 'milestone',
      color: 'cobalt',
      icon: 'bolt',
      xp: 100,
      progress: 1,
      target: 1,
      unlocked: true,
    },
    {
      id: 'b-2',
      title: '5-Day Rhythm',
      description: 'Study on 5 consecutive days without breaking pace.',
      category: 'streak',
      color: 'sun',
      icon: 'local_fire_department',
      xp: 250,
      progress: 3,
      target: 5,
      unlocked: false,
    },
    {
      id: 'b-3',
      title: 'Weekly Goal Closer',
      description: 'Reach your active weekly study-hours goal inside a rolling 7-day window.',
      category: 'focus',
      color: 'kelly',
      icon: 'flag',
      xp: 300,
      progress: 155,
      target: 360,
      unlocked: false,
    },
    {
      id: 'b-4',
      title: 'Task Finisher',
      description: 'Check off all active tasks on your sprint list.',
      category: 'milestone',
      color: 'coral',
      icon: 'task_alt',
      xp: 150,
      progress: 1,
      target: 3,
      unlocked: false,
    },
  ],

  tickets: [],

  featureRequests: [
    {
      id: 'fr-1',
      title: 'Two-way Google Calendar sync',
      description: 'Mirror StudySprint study blocks and exam deadlines directly to external calendars.',
      status: 'planned',
      votes: 42,
      voted: false,
      tag: 'Calendar',
    },
    {
      id: 'fr-2',
      title: 'Ambient rain & library noise mixer',
      description: 'Optional gentle background audio layered right inside the Focus timer stage.',
      status: 'in-review',
      votes: 28,
      voted: true,
      tag: 'Focus',
    },
  ],
};
