export type SubjectColor = 'cobalt' | 'kelly' | 'sun' | 'coral';

export interface Subject {
  id: string;
  code: string;
  name: string;
  instructor: string;
  credits: number;
  targetHoursPerWeek: number;
  color: SubjectColor;
  room: string;
  progress: number; // 0-100
  objectives: SubjectObjective[];
}

export interface SubjectObjective {
  id: string;
  text: string;
  done: boolean;
}

export interface StudyRecord {
  id: string;
  subjectId: string;
  topic: string;
  dateISO: string; // YYYY-MM-DD
  durationMinutes: number;
  mode: 'pomodoro' | 'stopwatch' | 'deep-work';
  focusScore: number; // 1-100
  confidence?: 1 | 2 | 3 | 4 | 5;
  notes?: string;
}

export interface StudyGoal {
  id: string;
  title: string;
  description: string;
  targetMinutes: number;
  period: 'weekly' | 'daily' | 'term';
  subjectIds: string[];
  dueDateISO: string;
}

export type TaskPriority = 'high' | 'medium' | 'low';

export interface StudyTask {
  id: string;
  subjectId: string;
  title: string;
  dueLabel: string;
  dueDateISO: string;
  estimatedMinutes: number;
  priority: TaskPriority;
  completed: boolean;
}

export interface StudyBlock {
  id: string;
  subjectId: string;
  title: string;
  dateISO: string;
  startHour: string; // e.g., "09:00"
  durationMinutes: number;
  type: 'deep-work' | 'review' | 'lab' | 'break';
  completed: boolean;
  notes?: string;
}

export type CalendarCategory = 'exam' | 'deadline' | 'lecture' | 'study';

export interface CalendarEvent {
  id: string;
  subjectId?: string;
  title: string;
  dateISO: string;
  startTime: string;
  endTime: string;
  location: string;
  category: CalendarCategory;
  notes?: string;
}

export type NotificationCategory = 'all' | 'reminders' | 'deadlines' | 'streaks' | 'system';

export interface AppNotification {
  id: string;
  category: Exclude<NotificationCategory, 'all'>;
  title: string;
  body: string;
  timestampLabel: string;
  read: boolean;
  subjectId?: string;
  actionLabel?: string;
  actionRoute?: string;
}

export interface StudentProfile {
  name: string;
  email: string;
  university: string;
  major: string;
  year: string;
  term: string;
  gpa: string;
  location: string;
  bio: string;
  avatarUrl: string;
  streakDays: number;
  studyWindow: 'morning' | 'afternoon' | 'evening' | 'night';
  preferredBlockMinutes: number;
  dailyTargetMinutes: number;
}

export type ThemeMode = 'light' | 'dark' | 'system';
export type AccentColor = 'cobalt' | 'sun' | 'coral' | 'kelly';
export type DensityMode = 'comfortable' | 'compact';

export interface UserSettings {
  theme: ThemeMode;
  accent: AccentColor;
  density: DensityMode;
  reducedMotion: boolean;
  subtleOutlines: boolean;
  pomodoroMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  autoStartBreaks: boolean;
  soundEnabled: boolean;
  dailyTargetHours: number;
  weekStartsMonday: boolean;
  showWeekendColumns: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  emailDigest: boolean;
  pushReminders: boolean;
  streakAlerts: boolean;
  deadlineAlerts: boolean;
  shareAnalytics: boolean;
  localBackupOnly: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: 'info' | 'success' | 'warning';
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  category: 'streak' | 'focus' | 'milestone';
  color: SubjectColor;
  icon: string;
  xp: number;
  progress: number;
  target: number;
  unlocked: boolean;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  email: string;
  message: string;
  createdAt: string;
  status: 'open' | 'resolved';
}

export interface FeatureRequestItem {
  id: string;
  title: string;
  description: string;
  status: 'planned' | 'in-review' | 'shipped';
  votes: number;
  voted: boolean;
  tag: string;
}

export interface StudySprintState {
  profile: StudentProfile;
  subjects: Subject[];
  studyRecords: StudyRecord[];
  goals: StudyGoal[];
  tasks: StudyTask[];
  studyBlocks: StudyBlock[];
  events: CalendarEvent[];
  notifications: AppNotification[];
  settings: UserSettings;
  badges: BadgeItem[];
  tickets: SupportTicket[];
  featureRequests: FeatureRequestItem[];
}
