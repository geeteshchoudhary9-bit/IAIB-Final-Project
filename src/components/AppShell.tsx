import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BarChart3,
  Bell,
  Calendar,
  Flame,
  HelpCircle,
  LayoutDashboard,
  ListChecks,
  Menu,
  Settings,
  Timer,
  User,
  X,
} from 'lucide-react';
import { useStudySprint } from '../context/StudySprintContext';
import { cn } from '../utils/cn';
import { Avatar } from './shared/Avatar';
import { ToastStack } from './shared/ToastStack';

const PRIMARY_NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/planner', label: 'Planner', icon: ListChecks },
  { to: '/calendar', label: 'Calendar', icon: Calendar },
  { to: '/focus', label: 'Focus', icon: Timer },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/achievements', label: 'Badges', icon: Award },
];

const SECONDARY_NAV = [
  { to: '/alerts', label: 'Alerts', icon: Bell },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/help', label: 'Help & Support', icon: HelpCircle },
];

const MOBILE_BOTTOM_NAV = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/planner', label: 'Planner', icon: ListChecks },
  { to: '/focus', label: 'Focus', icon: Timer },
  { to: '/analytics', label: 'Stats', icon: BarChart3 },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { state, studyStreakDays, unreadCount, toasts, dismissToast } = useStudySprint();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  const isNavActive = (to: string, end?: boolean) =>
    end ? location.pathname === to : location.pathname.startsWith(to);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Unified Desktop & Tablet Top Header */}
      <header className="sticky top-0 z-40 bg-white dark:bg-dark-surface-container-low border-b-2 border-ink-navy dark:border-dark-outline-variant">
        <div className="max-w-[1160px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand Mark */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/"
              className="flex items-center gap-2.5 group focus:outline-none"
              aria-label="StudySprint home"
            >
              <motion.div
                whileHover={{ rotate: -6, scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                className="w-8 h-8 rounded-DEFAULT bg-ink-navy dark:bg-dark-primary border-2 border-ink-navy dark:border-dark-outline flex items-center justify-center relative overflow-hidden"
              >
                <span className="w-3 h-3 rounded-sm bg-sun-yellow -translate-x-1 translate-y-1" />
                <span className="w-3 h-3 rounded-full bg-cobalt-shape dark:bg-white absolute top-1 right-1" />
              </motion.div>
              <div className="leading-none">
                <span className="font-display font-bold text-lg tracking-tight text-ink-navy dark:text-dark-on-surface">
                  StudySprint
                </span>
                <span className="hidden sm:block text-[10px] font-mono font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tracking-wide uppercase">
                  {state.profile.term}
                </span>
              </div>
            </Link>
          </div>

          {/* Primary Navigation with Sliding Active Pill (Desktop) */}
          <nav
            className="hidden lg:flex items-center gap-1"
            aria-label="Primary navigation"
          >
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.to, item.end);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={cn(
                    'relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT text-sm font-semibold transition-colors duration-120',
                    active
                      ? 'text-white dark:text-dark-on-primary'
                      : 'text-ink-navy/80 dark:text-dark-on-surface-variant hover:text-ink-navy dark:hover:text-dark-on-surface',
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-nav-active-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-DEFAULT bg-ink-navy dark:bg-dark-primary border border-ink-navy dark:border-dark-primary"
                    />
                  )}
                  <Icon className="relative z-10 w-4 h-4 shrink-0" />
                  <span className="relative z-10">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Compact Tablet Navigation */}
          <nav
            className="hidden md:flex lg:hidden items-center gap-1"
            aria-label="Tablet navigation"
          >
            {PRIMARY_NAV.slice(0, 5).map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  title={item.label}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-DEFAULT text-xs font-semibold transition-colors duration-120 border',
                      isActive
                        ? 'bg-ink-navy dark:bg-dark-primary text-white dark:text-dark-on-primary border-ink-navy dark:border-dark-primary'
                        : 'border-transparent text-ink-navy/80 dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high',
                    )
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Utility Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sun-yellow border border-ink-navy text-ink-navy font-mono text-xs font-semibold tabular-nums"
              title="Current study streak"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{studyStreakDays}d</span>
            </motion.div>

            <NavLink
              to="/alerts"
              aria-label="Notifications"
              className={({ isActive }) =>
                cn(
                  'relative w-10 h-10 sm:w-9 sm:h-9 rounded-DEFAULT border flex items-center justify-center transition-colors active:scale-95',
                  isActive
                    ? 'bg-light-primary text-white border-ink-navy'
                    : 'bg-white dark:bg-dark-surface-container border-ink-navy/30 dark:border-dark-outline-variant text-ink-navy dark:text-dark-on-surface hover:border-ink-navy dark:hover:border-dark-primary',
                )
              }
            >
              <Bell className="w-4 h-4" />
              <AnimatePresence>
                {unreadCount > 0 && (
                  <motion.span
                    key={unreadCount}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                    className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-coral-shape text-white text-[10px] font-mono font-bold flex items-center justify-center border border-ink-navy tabular-nums"
                  >
                    {unreadCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </NavLink>

            <NavLink
              to="/settings"
              aria-label="Settings"
              className={({ isActive }) =>
                cn(
                  'hidden sm:flex w-9 h-9 rounded-DEFAULT border items-center justify-center transition-colors',
                  isActive
                    ? 'bg-light-primary text-white border-ink-navy'
                    : 'bg-white dark:bg-dark-surface-container border-ink-navy/30 dark:border-dark-outline-variant text-ink-navy dark:text-dark-on-surface hover:border-ink-navy dark:hover:border-dark-primary',
                )
              }
            >
              <Settings className="w-4 h-4" />
            </NavLink>

            <NavLink
              to="/help"
              aria-label="Help and Support"
              className={({ isActive }) =>
                cn(
                  'hidden md:flex w-9 h-9 rounded-DEFAULT border items-center justify-center transition-colors',
                  isActive
                    ? 'bg-light-primary text-white border-ink-navy'
                    : 'bg-white dark:bg-dark-surface-container border-ink-navy/30 dark:border-dark-outline-variant text-ink-navy dark:text-dark-on-surface hover:border-ink-navy dark:hover:border-dark-primary',
                )
              }
            >
              <HelpCircle className="w-4 h-4" />
            </NavLink>

            <Link
              to="/profile"
              aria-label="Student profile"
              className={cn(
                'rounded-full p-0.5 border-2 transition-colors',
                location.pathname.startsWith('/profile')
                  ? 'border-light-primary'
                  : 'border-transparent hover:border-ink-navy dark:hover:border-dark-primary',
              )}
            >
              <Avatar src={state.profile.avatarUrl} name={state.profile.name} size="sm" />
            </Link>

            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden w-11 h-11 rounded-DEFAULT border border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container flex items-center justify-center text-ink-navy dark:text-dark-on-surface"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 md:px-6 py-5 md:py-7 pb-28 md:pb-10">
        {children}
      </main>

      {/* Minimal Editorial Footer (Desktop) */}
      <footer className="hidden lg:block border-t border-ink-navy/15 dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container-low">
        <div className="max-w-[1160px] mx-auto px-6 py-4 flex items-center justify-between text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-ink-navy dark:text-dark-on-surface">
              StudySprint
            </span>
            <span>·</span>
            <span>Unified study planner workspace</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/help" className="hover:text-light-primary font-medium">
              Help &amp; Support
            </Link>
            <Link to="/settings" className="hover:text-light-primary font-medium">
              Settings
            </Link>
            <Link to="/profile" className="hover:text-light-primary font-medium">
              {state.profile.name}
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (48px comfortable touch targets + sliding indicator + safe-area inset) */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-dark-surface-container-low/95 backdrop-blur-sm border-t-2 border-ink-navy dark:border-dark-outline-variant px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 gap-1">
          {MOBILE_BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.to, item.end);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] py-1.5 rounded-DEFAULT text-[11px] font-semibold transition-colors active:scale-95',
                  active
                    ? 'text-white dark:text-dark-on-primary'
                    : 'text-ink-navy/75 dark:text-dark-on-surface-variant',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-bottom-active-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-DEFAULT bg-ink-navy dark:bg-dark-primary"
                  />
                )}
                <Icon className="relative z-10 w-4 h-4" />
                <span className="relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 min-h-[48px] py-1.5 rounded-DEFAULT text-[11px] font-semibold text-ink-navy/75 dark:text-dark-on-surface-variant"
            aria-label="More pages"
          >
            <Menu className="w-4 h-4" />
            <span>More</span>
          </motion.button>
        </div>
      </nav>

      {/* Slide-out Mobile/Tablet Drawer with Spring Transition */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 lg:hidden bg-ink-navy/50"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 36 }}
              className="absolute right-0 top-0 bottom-0 w-72 max-w-[85vw] bg-white dark:bg-dark-surface-container-low border-l-2 border-ink-navy dark:border-dark-outline-variant flex flex-col"
              onClick={(e) => e.stopPropagation()}
              aria-label="All navigation links"
            >
              <div className="flex items-center justify-between px-4 h-16 border-b border-ink-navy/15 dark:border-dark-outline-variant">
                <span className="font-display font-bold text-lg text-ink-navy dark:text-dark-on-surface">
                  StudySprint
                </span>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="w-10 h-10 rounded-DEFAULT border border-ink-navy dark:border-dark-outline-variant flex items-center justify-center text-ink-navy dark:text-dark-on-surface"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>

              <div className="p-4 flex-1 overflow-y-auto space-y-5">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
                    Workspace
                  </div>
                  <div className="space-y-1">
                    {PRIMARY_NAV.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          end={item.end}
                          onClick={() => setDrawerOpen(false)}
                          className={({ isActive }) =>
                            cn(
                              'flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-DEFAULT text-sm font-semibold border transition-all active:scale-[0.98]',
                              isActive
                                ? 'bg-ink-navy dark:bg-dark-primary text-white dark:text-dark-on-primary border-ink-navy'
                                : 'border-transparent text-ink-navy dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high',
                            )
                          }
                        >
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </NavLink>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
                    Account &amp; Help
                  </div>
                  <div className="space-y-1">
                    {SECONDARY_NAV.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          onClick={() => setDrawerOpen(false)}
                          className={({ isActive }) =>
                            cn(
                              'flex items-center justify-between px-3 py-2.5 min-h-[44px] rounded-DEFAULT text-sm font-semibold border transition-all active:scale-[0.98]',
                              isActive
                                ? 'bg-light-primary text-white border-ink-navy'
                                : 'border-transparent text-ink-navy dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high',
                            )
                          }
                        >
                          <span className="flex items-center gap-3">
                            <Icon className="w-4 h-4" />
                            <span>{item.label}</span>
                          </span>
                          {item.to === '/alerts' && unreadCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-coral-shape text-white text-[10px] font-mono font-bold tabular-nums">
                              {unreadCount}
                            </span>
                          )}
                        </NavLink>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-ink-navy/15 dark:border-dark-outline-variant flex items-center gap-3">
                <Avatar src={state.profile.avatarUrl} name={state.profile.name} size="md" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-ink-navy dark:text-dark-on-surface truncate">
                    {state.profile.name}
                  </div>
                  <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {state.profile.email}
                  </div>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
