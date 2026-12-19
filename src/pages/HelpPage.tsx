import { useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  PlayCircle,
  Search,
  Send,
} from 'lucide-react';
import { useStudySprint } from '../context/StudySprintContext';
import { cn } from '../utils/cn';

const HELP_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'getting-started', label: 'Getting Started' },
  { id: 'tutorials', label: 'Tutorials' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: 'Contact Support' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'features', label: 'Feature Requests' },
] as const;

type HelpTabId = (typeof HELP_TABS)[number]['id'];

const FAQ_ITEMS = [
  {
    q: 'Where is my StudySprint data saved?',
    a: 'During this UI integration phase, all subjects, tasks, study records, goals, and settings are persisted locally in your browser via localStorage.',
  },
  {
    q: 'How do study records connect to my goal?',
    a: 'Every session logged from Focus, Dashboard, or Analytics automatically updates your active goal progress bar and unlocks milestone badges.',
  },
  {
    q: 'Can I switch between Pomodoro and Stopwatch modes?',
    a: 'Yes. Open the Focus page and use the mode toggle at the top right to jump between Pomodoro sprints, an open Stopwatch with checkpoints, and Break timers.',
  },
];

const TUTORIALS = [
  { title: 'Build a steady weekly study rhythm', duration: '2 min', category: 'Planner' },
  { title: 'Run your first 25-minute Pomodoro sprint', duration: '3 min', category: 'Focus' },
  { title: 'Read pacing charts and subject balance', duration: '4 min', category: 'Analytics' },
];

export function HelpPage() {
  const { page } = useParams<{ page?: string }>();
  const navigate = useNavigate();
  const { state, addTicket, toggleVoteFeature, addFeatureRequest, addToast } = useStudySprint();
  const [search, setSearch] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [featureTitle, setFeatureTitle] = useState('');
  const [featureDesc, setFeatureDesc] = useState('');

  const activeTab: HelpTabId = HELP_TABS.some((t) => t.id === page)
    ? (page as HelpTabId)
    : 'overview';

  const handleSubmitTicket = (e: FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMessage.trim()) {
      addToast('Missing details', 'Please enter both a subject and message.', 'warning');
      return;
    }
    addTicket({
      subject: ticketSubject.trim(),
      message: ticketMessage.trim(),
      category: 'General',
      email: state.profile.email,
    });
    setTicketSubject('');
    setTicketMessage('');
  };

  const handleSubmitFeedback = (e: FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) {
      addToast('Feedback is empty', 'Please share a quick note before sending.', 'warning');
      return;
    }
    addToast('Thanks for the feedback!', 'Your note was recorded locally.', 'success');
    setFeedbackText('');
  };

  const handleSubmitFeature = (e: FormEvent) => {
    e.preventDefault();
    if (!featureTitle.trim()) {
      addToast('Title required', 'Please enter a short feature title.', 'warning');
      return;
    }
    addFeatureRequest({
      title: featureTitle.trim(),
      description: featureDesc.trim() || 'Requested from StudySprint Help Center.',
      tag: 'Workspace',
    });
    setFeatureTitle('');
    setFeatureDesc('');
  };

  return (
    <div className="space-y-6 animate-page-enter">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Help &amp; Support Center
          </span>
          <h1 className="font-display text-3xl font-bold text-ink-navy dark:text-dark-on-surface mt-0.5">
            How can we help?
          </h1>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guides or FAQ..."
            className="w-full pl-9 pr-3 py-2 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-sm"
          />
        </div>
      </section>

      {/* Sub-navigation Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 snap-x snap-mandatory">
        {HELP_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => navigate(`/help/${tab.id}`)}
            className={cn(
              'px-3.5 py-1.5 min-h-[44px] sm:min-h-0 inline-flex items-center rounded-DEFAULT border-2 text-xs font-semibold whitespace-nowrap shrink-0 snap-start transition-all active:scale-[0.97]',
              activeTab === tab.id
                ? 'bg-ink-navy dark:bg-dark-primary text-white dark:text-dark-on-primary border-ink-navy'
                : 'bg-white dark:bg-dark-surface-container-low text-ink-navy dark:text-dark-on-surface border-ink-navy/20 dark:border-dark-outline-variant hover:border-ink-navy',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HELP_TABS.slice(1).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(`/help/${item.id}`)}
              className="text-left p-5 rounded-md border-2 border-ink-navy dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container-low card-interactive"
            >
              <div className="font-display font-bold text-lg text-ink-navy dark:text-dark-on-surface">
                {item.label}
              </div>
              <p className="text-xs text-light-on-surface-variant mt-1">
                Open the {item.label.toLowerCase()} guide inside StudySprint.
              </p>
            </button>
          ))}
        </div>
      )}

      {activeTab === 'getting-started' && (
        <div className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy rounded-md p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">Getting started checklist</h2>
          {[
            'Confirm your 2 active subjects in Profile',
            'Review your 3 sprint tasks on Dashboard',
            'Run a 25-minute focus sprint and log your session',
            'Check your weekly goal progress in Analytics',
          ].map((step, idx) => (
            <div key={step} className="flex items-center gap-3 p-3 rounded-DEFAULT border border-ink-navy/20 bg-light-surface-container-low dark:bg-dark-surface-container">
              <CheckCircle2 className={cn('w-5 h-5 shrink-0', idx < 2 ? 'text-kelly-green' : 'text-ink-navy/35')} />
              <span className="text-sm font-semibold">{step}</span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'tutorials' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TUTORIALS.map((t) => (
            <div key={t.title} className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy rounded-md p-5 flex flex-col justify-between gap-4">
              <div>
                <span className="inline-block px-2 py-0.5 rounded-sm bg-sun-yellow border border-ink-navy text-[11px] font-bold text-ink-navy">
                  {t.category}
                </span>
                <h3 className="font-display font-bold text-base mt-3">{t.title}</h3>
              </div>
              <div className="flex items-center justify-between text-xs font-mono text-light-on-surface-variant">
                <span>{t.duration} watch</span>
                <PlayCircle className="w-5 h-5 text-cobalt-shape" />
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'faq' && (
        <div className="space-y-3">
          {FAQ_ITEMS.filter(
            (f) =>
              !search.trim() ||
              f.q.toLowerCase().includes(search.toLowerCase()) ||
              f.a.toLowerCase().includes(search.toLowerCase()),
          ).map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={item.q} className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy rounded-md overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left font-display font-bold text-base"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={cn('w-4 h-4 shrink-0 transition-transform', open && 'rotate-180')} />
                </button>
                {open && (
                  <div className="px-5 pb-4 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'contact' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleSubmitTicket} className="lg:col-span-7 bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy rounded-md p-6 space-y-4">
            <h2 className="font-display text-xl font-bold">Send a support request</h2>
            <div>
              <label className="block text-xs font-semibold mb-1">Subject</label>
              <input
                type="text"
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                required
                placeholder="Briefly describe the issue"
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Details</label>
              <textarea
                rows={4}
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                required
                placeholder="Tell us what happened..."
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm resize-none"
              />
            </div>
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT border-2 border-ink-navy bg-light-primary text-white text-sm font-semibold">
              <Send className="w-4 h-4" />
              <span>Submit ticket</span>
            </button>
          </form>

          <div className="lg:col-span-5 bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy rounded-md p-6">
            <h3 className="font-display font-bold text-base mb-3">Recent tickets ({state.tickets.length})</h3>
            {state.tickets.length === 0 ? (
              <p className="text-xs text-light-on-surface-variant">No support tickets logged yet.</p>
            ) : (
              <div className="space-y-2">
                {state.tickets.map((t) => (
                  <div key={t.id} className="p-3 rounded-DEFAULT border border-ink-navy/20 bg-light-surface-container-low dark:bg-dark-surface-container">
                    <div className="font-mono text-[11px] text-cobalt-shape font-bold">{t.id}</div>
                    <div className="text-sm font-semibold mt-0.5">{t.subject}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'feedback' && (
        <form onSubmit={handleSubmitFeedback} className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy rounded-md p-6 space-y-4 max-w-2xl">
          <h2 className="font-display text-xl font-bold">Share product feedback</h2>
          <textarea
            rows={5}
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            required
            placeholder="What feels great in StudySprint? What could be sharper?"
            className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm resize-none"
          />
          <button type="submit" className="px-5 py-2 rounded-DEFAULT border-2 border-ink-navy bg-light-primary text-white text-sm font-semibold">
            Send feedback
          </button>
        </form>
      )}

      {activeTab === 'features' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-3">
            {state.featureRequests.map((fr) => (
              <div key={fr.id} className="p-4 rounded-md border-2 border-ink-navy bg-white dark:bg-dark-surface-container-low flex items-start gap-4">
                <button
                  type="button"
                  onClick={() => toggleVoteFeature(fr.id)}
                  className={cn(
                    'flex flex-col items-center justify-center w-12 py-2 rounded-DEFAULT border-2 border-ink-navy shrink-0 font-mono text-xs font-bold tabular-nums transition-colors',
                    fr.voted ? 'bg-sun-yellow text-ink-navy' : 'bg-light-surface-container-low dark:bg-dark-surface-container',
                  )}
                >
                  <ArrowUp className="w-4 h-4" />
                  <span>{fr.votes}</span>
                </button>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display font-bold text-base">{fr.title}</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase border border-ink-navy/30">
                      {fr.status}
                    </span>
                  </div>
                  <p className="text-xs text-light-on-surface-variant mt-1">{fr.description}</p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmitFeature} className="lg:col-span-5 bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy rounded-md p-5 space-y-3 h-fit">
            <h3 className="font-display font-bold text-base">Request a feature</h3>
            <input
              type="text"
              value={featureTitle}
              onChange={(e) => setFeatureTitle(e.target.value)}
              required
              placeholder="Feature title"
              className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm"
            />
            <textarea
              rows={3}
              value={featureDesc}
              onChange={(e) => setFeatureDesc(e.target.value)}
              placeholder="Why would this help your study flow?"
              className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm resize-none"
            />
            <button type="submit" className="w-full py-2 rounded-DEFAULT border-2 border-ink-navy bg-ink-navy text-white text-sm font-semibold">
              Post idea
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
