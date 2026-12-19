import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { Avatar } from '../components/shared/Avatar';
import { ConfirmDeleteModal } from '../components/shared/ConfirmDeleteModal';
import { MaterialIcon } from '../components/shared/MaterialIcon';
import { SegmentedControl } from '../components/shared/SegmentedControl';
import { ToggleSwitch } from '../components/shared/ToggleSwitch';
import { useStudySprint } from '../context/StudySprintContext';
import type { AccentColor, DensityMode, ThemeMode } from '../types/studysprint';
import { cn } from '../utils/cn';

const SECTIONS = [
  { id: 'account', label: 'Account', subtitle: 'Profile & identity', icon: 'person' },
  { id: 'appearance', label: 'Appearance', subtitle: 'Theme, accent & density', icon: 'palette' },
  { id: 'planner', label: 'Planner', subtitle: 'Calendar & study week', icon: 'calendar_month' },
  { id: 'notifications', label: 'Notifications', subtitle: 'Alerts & quiet hours', icon: 'notifications' },
  { id: 'productivity', label: 'Productivity', subtitle: 'Timer & daily target', icon: 'timer' },
  { id: 'accessibility', label: 'Accessibility', subtitle: 'Motion & contrast', icon: 'accessibility_new' },
  { id: 'privacy', label: 'Privacy', subtitle: 'Data & reset controls', icon: 'shield' },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

const ACCENTS: { id: AccentColor; label: string; swatch: string }[] = [
  { id: 'cobalt', label: 'Cobalt', swatch: '#1D4ED8' },
  { id: 'sun', label: 'Sun', swatch: '#FDC425' },
  { id: 'coral', label: 'Coral', swatch: '#EF4444' },
  { id: 'kelly', label: 'Kelly', swatch: '#16A34A' },
];

export function SettingsPage() {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();
  const { state, updateSettings, updateProfile, resetSettings, resetAllData } = useStudySprint();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const activeSection: SectionId = SECTIONS.some((s) => s.id === section)
    ? (section as SectionId)
    : 'account';

  return (
    <div className="space-y-6 animate-page-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Workspace Preferences
          </span>
          <h1 className="font-display text-3xl font-bold text-ink-navy dark:text-dark-on-surface mt-0.5">
            Settings
          </h1>
        </div>
        <button
          type="button"
          onClick={resetSettings}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-xs font-semibold hover:bg-light-surface-container"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset defaults</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Navigation Rail */}
        <aside className="lg:col-span-4 space-y-1.5">
          <div className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0 snap-x snap-mandatory">
            {SECTIONS.map((item) => {
              const active = item.id === activeSection;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(`/settings/${item.id}`)}
                  className={cn(
                    'flex items-center gap-3 px-3.5 py-3 min-h-[44px] lg:min-h-0 rounded-DEFAULT border-2 text-left transition-all shrink-0 snap-start lg:w-full active:scale-[0.97]',
                    active
                      ? 'bg-ink-navy dark:bg-dark-primary text-white dark:text-dark-on-primary border-ink-navy'
                      : 'bg-white dark:bg-dark-surface-container-low text-ink-navy dark:text-dark-on-surface border-ink-navy/20 dark:border-dark-outline-variant hover:border-ink-navy',
                  )}
                >
                  <MaterialIcon name={item.icon} className="text-lg shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-bold leading-tight">{item.label}</div>
                    <div className="hidden lg:block text-[11px] opacity-75 truncate">
                      {item.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Settings Panel */}
        <section className="lg:col-span-8 bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-6 contrast-card density-card">
          {activeSection === 'account' && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold">Account</h2>
              <div className="flex items-center gap-4 p-4 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container border border-ink-navy/20">
                <Avatar src={state.profile.avatarUrl} name={state.profile.name} size="lg" />
                <div>
                  <div className="font-display font-bold text-lg">{state.profile.name}</div>
                  <div className="text-xs text-light-on-surface-variant">{state.profile.email}</div>
                  <div className="text-xs font-mono mt-1">{state.profile.major} · {state.profile.term}</div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Display name</label>
                  <input
                    type="text"
                    value={state.profile.name}
                    onChange={(e) => updateProfile({ name: e.target.value }, { silent: true })}
                    className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Academic term</label>
                  <input
                    type="text"
                    value={state.profile.term}
                    onChange={(e) => updateProfile({ term: e.target.value }, { silent: true })}
                    className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {activeSection === 'appearance' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-xl font-bold">Appearance</h2>
                <p className="text-xs text-light-on-surface-variant mt-0.5">
                  Changes apply live across every StudySprint screen.
                </p>
              </div>

              <div>
                <div className="text-sm font-semibold mb-2">Theme mode</div>
                <SegmentedControl<ThemeMode>
                  value={state.settings.theme}
                  onChange={(theme) => updateSettings({ theme })}
                  options={[
                    { value: 'light', label: 'Light' },
                    { value: 'dark', label: 'Dark' },
                    { value: 'system', label: 'System' },
                  ]}
                />
              </div>

              <div>
                <div className="text-sm font-semibold mb-2">Accent color</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {ACCENTS.map((a) => {
                    const active = state.settings.accent === a.id;
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => updateSettings({ accent: a.id })}
                        className={cn(
                          'p-3 rounded-DEFAULT border-2 flex items-center gap-2.5 text-sm font-semibold',
                          active
                            ? 'border-ink-navy dark:border-white bg-light-surface-container dark:bg-dark-surface-container-high'
                            : 'border-ink-navy/20 dark:border-dark-outline-variant',
                        )}
                      >
                        <span
                          className="w-5 h-5 rounded-full border border-ink-navy shrink-0"
                          style={{ backgroundColor: a.swatch }}
                        />
                        <span>{a.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-sm font-semibold mb-2">Layout density</div>
                <SegmentedControl<DensityMode>
                  value={state.settings.density}
                  onChange={(density) => updateSettings({ density })}
                  options={[
                    { value: 'comfortable', label: 'Comfortable' },
                    { value: 'compact', label: 'Compact' },
                  ]}
                />
              </div>
            </div>
          )}

          {activeSection === 'planner' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold">Planner</h2>
              <ToggleSwitch
                label="Week starts on Monday"
                description="Align weekly planner and calendar grid to Monday."
                checked={state.settings.weekStartsMonday}
                onChange={(v) => updateSettings({ weekStartsMonday: v })}
              />
              <ToggleSwitch
                label="Show weekend columns"
                description="Keep Saturday and Sunday visible inside schedule views."
                checked={state.settings.showWeekendColumns}
                onChange={(v) => updateSettings({ showWeekendColumns: v })}
              />
            </div>
          )}

          {activeSection === 'notifications' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold">Notifications</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">Quiet hours start</label>
                  <input
                    type="time"
                    value={state.settings.quietHoursStart}
                    onChange={(e) => updateSettings({ quietHoursStart: e.target.value })}
                    className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Quiet hours end</label>
                  <input
                    type="time"
                    value={state.settings.quietHoursEnd}
                    onChange={(e) => updateSettings({ quietHoursEnd: e.target.value })}
                    className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container font-mono text-sm"
                  />
                </div>
              </div>
              <ToggleSwitch
                label="Push reminders"
                checked={state.settings.pushReminders}
                onChange={(v) => updateSettings({ pushReminders: v })}
              />
              <ToggleSwitch
                label="Deadline alerts"
                checked={state.settings.deadlineAlerts}
                onChange={(v) => updateSettings({ deadlineAlerts: v })}
              />
              <ToggleSwitch
                label="Streak check-ins"
                checked={state.settings.streakAlerts}
                onChange={(v) => updateSettings({ streakAlerts: v })}
              />
            </div>
          )}

          {activeSection === 'productivity' && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold">Productivity</h2>
              <div>
                <div className="flex justify-between text-sm font-semibold mb-2">
                  <span>Default Pomodoro length</span>
                  <span className="font-mono tabular-nums">{state.settings.pomodoroMinutes} min</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={60}
                  step={5}
                  value={state.settings.pomodoroMinutes}
                  onChange={(e) => updateSettings({ pomodoroMinutes: Number(e.target.value) })}
                  className="w-full paced-slider"
                />
              </div>
              <div>
                <div className="flex justify-between text-sm font-semibold mb-2">
                  <span>Short break length</span>
                  <span className="font-mono tabular-nums">{state.settings.shortBreakMinutes} min</span>
                </div>
                <input
                  type="range"
                  min={3}
                  max={15}
                  step={1}
                  value={state.settings.shortBreakMinutes}
                  onChange={(e) => updateSettings({ shortBreakMinutes: Number(e.target.value) })}
                  className="w-full paced-slider"
                />
              </div>
              <ToggleSwitch
                label="Auto-start breaks"
                description="Flow directly into recovery mode when a sprint ends."
                checked={state.settings.autoStartBreaks}
                onChange={(v) => updateSettings({ autoStartBreaks: v })}
              />
              <ToggleSwitch
                label="Session chime sounds"
                checked={state.settings.soundEnabled}
                onChange={(v) => updateSettings({ soundEnabled: v })}
              />
            </div>
          )}

          {activeSection === 'accessibility' && (
            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold">Accessibility</h2>
              <ToggleSwitch
                label="Reduce motion"
                description="Minimize page entrance and micro-interaction animations."
                checked={state.settings.reducedMotion}
                onChange={(v) => updateSettings({ reducedMotion: v })}
              />
              <ToggleSwitch
                label="Subtle card outlines"
                description="Switch 2px navy borders to softer 1px dividers."
                checked={state.settings.subtleOutlines}
                onChange={(v) => updateSettings({ subtleOutlines: v })}
              />
            </div>
          )}

          {activeSection === 'privacy' && (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-bold">Privacy &amp; Data</h2>
              <ToggleSwitch
                label="Keep workspace local only"
                description="All records stay in browser localStorage with zero external sync."
                checked={state.settings.localBackupOnly}
                onChange={(v) => updateSettings({ localBackupOnly: v })}
              />
              <div className="p-4 rounded-DEFAULT border-2 border-coral-shape bg-[#FEE2E2] dark:bg-[#450A0A] text-ink-navy dark:text-white space-y-3">
                <div>
                  <div className="font-display font-bold text-sm">Reset starter workspace</div>
                  <p className="text-xs opacity-85 mt-0.5">
                    Restores the minimal starter dataset (2 subjects, 3 study records, 1 goal, 3 tasks).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(true)}
                  className="px-4 py-2 rounded-DEFAULT border-2 border-ink-navy bg-coral-shape text-white text-xs font-bold hover:opacity-90"
                >
                  Reset StudySprint data
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <ConfirmDeleteModal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={resetAllData}
        title="Reset all StudySprint data?"
        confirmLabel="Reset workspace"
        itemLabel="Restore starter workspace"
        description="This permanently replaces your saved study records, tasks, blocks, events, and settings with the minimal starter dataset."
      />
    </div>
  );
}
