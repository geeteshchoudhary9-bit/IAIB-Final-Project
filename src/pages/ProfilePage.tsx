import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  BookOpen,
  Building2,
  Flame,
  GraduationCap,
  Mail,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import { Avatar } from '../components/shared/Avatar';
import { ConfirmDeleteModal } from '../components/shared/ConfirmDeleteModal';
import { Modal } from '../components/shared/Modal';
import { useStudySprint } from '../context/StudySprintContext';
import { SUBJECT_COLOR_META } from '../data/seedData';
import type { Subject, SubjectColor } from '../types/studysprint';
import { cn } from '../utils/cn';
import { formatHoursDecimal } from '../utils/formatters';

export function ProfilePage() {
  const {
    state,
    totalStudyMinutes,
    studyStreakDays,
    updateProfile,
    addSubject,
    deleteSubject,
  } = useStudySprint();

  const [editOpen, setEditOpen] = useState(false);
  const [subjectOpen, setSubjectOpen] = useState(false);

  const [name, setName] = useState(state.profile.name);
  const [major, setMajor] = useState(state.profile.major);
  const [university, setUniversity] = useState(state.profile.university);
  const [term, setTerm] = useState(state.profile.term);
  const [bio, setBio] = useState(state.profile.bio);

  const [code, setCode] = useState('');
  const [subName, setSubName] = useState('');
  const [instructor, setInstructor] = useState('');
  const [room, setRoom] = useState('');
  const [color, setColor] = useState<SubjectColor>('sun');
  const [subjectError, setSubjectError] = useState<string | null>(null);

  const [profileErrors, setProfileErrors] = useState<{ name?: string; major?: string; university?: string; term?: string }>({});
  const [deletingSubject, setDeletingSubject] = useState<Subject | null>(null);

  useEffect(() => {
    if (!editOpen) return;
    setName(state.profile.name);
    setMajor(state.profile.major);
    setUniversity(state.profile.university);
    setTerm(state.profile.term);
    setBio(state.profile.bio);
    setProfileErrors({});
  }, [editOpen, state.profile]);

  useEffect(() => {
    if (!subjectOpen) return;
    setCode('');
    setSubName('');
    setInstructor('');
    setRoom('');
    setColor('sun');
    setSubjectError(null);
  }, [subjectOpen]);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const errs: { name?: string; major?: string; university?: string; term?: string } = {};
    if (!name.trim()) errs.name = 'Full name is required.';
    else if (name.trim().length < 2) errs.name = 'Full name must be at least 2 characters.';
    if (!major.trim()) errs.major = 'Major is required.';
    if (!university.trim()) errs.university = 'University is required.';
    if (!term.trim()) errs.term = 'Term is required.';

    if (Object.keys(errs).length > 0) {
      setProfileErrors(errs);
      return;
    }
    updateProfile({
      name: name.trim(),
      major: major.trim(),
      university: university.trim(),
      term: term.trim(),
      bio: bio.trim(),
    });
    setEditOpen(false);
  };

  const handleAddSubject = (e: FormEvent) => {
    e.preventDefault();
    const normalizedCode = code.trim().toUpperCase();
    const trimmedName = subName.trim();
    if (!normalizedCode || !trimmedName) {
      setSubjectError('Both subject code and subject name are required.');
      return;
    }
    if (state.subjects.some((s) => s.code.toUpperCase() === normalizedCode)) {
      setSubjectError(`${normalizedCode} is already in your enrolled subjects.`);
      return;
    }
    addSubject({
      code: normalizedCode,
      name: trimmedName,
      instructor: instructor.trim() || 'TBD',
      room: room.trim() || 'Campus',
      credits: 3,
      targetHoursPerWeek: 3,
      color,
      progress: 0,
    });
    setSubjectOpen(false);
  };

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Hero Student Card */}
      <section className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-6 md:p-8 contrast-card">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <Avatar
            src={state.profile.avatarUrl}
            name={state.profile.name}
            size="xl"
            className="rounded-md border-2"
          />

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sun-yellow border border-ink-navy text-ink-navy text-xs font-semibold mb-2">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{studyStreakDays}-day streak · {state.profile.term}</span>
                </div>
                <h1 className="font-display text-3xl font-bold text-ink-navy dark:text-dark-on-surface">
                  {state.profile.name}
                </h1>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 max-w-2xl">
                  {state.profile.bio}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="px-4 py-2 rounded-DEFAULT border-2 border-ink-navy bg-ink-navy text-white text-sm font-semibold hover:bg-light-primary btn-tactile"
              >
                Edit profile
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-cobalt-shape shrink-0" />
                <span className="truncate">{state.profile.major}</span>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-kelly-green shrink-0" />
                <span className="truncate">{state.profile.university}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-coral-shape shrink-0" />
                <span className="truncate">{state.profile.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-sun-yellow shrink-0" />
                <span className="truncate">{state.profile.location}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Academic Standing Snapshot */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-cobalt-shape text-white border-2 border-ink-navy rounded-md p-4">
          <div className="text-xs font-mono uppercase opacity-85">Current GPA</div>
          <div className="font-mono text-3xl font-bold mt-1 tabular-nums">{state.profile.gpa}</div>
        </div>
        <div className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-4">
          <div className="text-xs font-mono uppercase text-light-on-surface-variant">Subjects</div>
          <div className="font-mono text-3xl font-bold mt-1 tabular-nums">{state.subjects.length}</div>
        </div>
        <div className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-4">
          <div className="text-xs font-mono uppercase text-light-on-surface-variant">Hours logged</div>
          <div className="font-mono text-3xl font-bold mt-1 tabular-nums">
            {formatHoursDecimal(totalStudyMinutes)}h
          </div>
        </div>
        <div className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-4">
          <div className="text-xs font-mono uppercase text-light-on-surface-variant">Daily target</div>
          <div className="font-mono text-3xl font-bold mt-1 tabular-nums">
            {state.profile.dailyTargetMinutes}m
          </div>
        </div>
      </section>

      {/* Enrolled Subjects Management */}
      <section className="bg-white dark:bg-dark-surface-container-low border-2 border-ink-navy dark:border-dark-outline-variant rounded-md p-6 contrast-card">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cobalt-shape" />
            <h2 className="font-display text-lg font-bold text-ink-navy dark:text-dark-on-surface">
              Enrolled subjects ({state.subjects.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setSubjectOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-DEFAULT border-2 border-ink-navy bg-light-primary text-white text-xs font-semibold hover:bg-cobalt-shape"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add subject</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.subjects.map((sub) => {
            const meta = SUBJECT_COLOR_META[sub.color];
            return (
              <div
                key={sub.id}
                className="p-4 rounded-DEFAULT border-2 border-ink-navy dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <span
                    className={cn(
                      'inline-block px-2 py-0.5 rounded-sm text-xs font-mono font-bold border border-ink-navy',
                      meta.bg,
                      meta.text,
                    )}
                  >
                    {sub.code}
                  </span>
                  <h3 className="font-display font-bold text-base text-ink-navy dark:text-dark-on-surface mt-2">
                    {sub.name}
                  </h3>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                    {sub.instructor} · {sub.room} · {sub.credits} credits
                  </p>
                </div>
                {state.subjects.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setDeletingSubject(sub)}
                    aria-label={`Remove ${sub.code}`}
                    className="p-1.5 text-light-on-surface-variant hover:text-coral-shape"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit student profile">
        <form onSubmit={handleSaveProfile} noValidate className="space-y-4">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-semibold mb-1">
              Full name <span className="text-coral-shape">*</span>
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (profileErrors.name) setProfileErrors((p) => ({ ...p, name: undefined }));
              }}
              className={cn(
                'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container text-sm',
                profileErrors.name ? 'border-coral-shape' : 'border-ink-navy',
              )}
            />
            {profileErrors.name && (
              <p className="mt-1 flex items-center gap-1 text-xs font-medium text-coral-shape" role="alert">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{profileErrors.name}</span>
              </p>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="profile-major" className="block text-xs font-semibold mb-1">
                Major <span className="text-coral-shape">*</span>
              </label>
              <input
                id="profile-major"
                type="text"
                value={major}
                onChange={(e) => {
                  setMajor(e.target.value);
                  if (profileErrors.major) setProfileErrors((p) => ({ ...p, major: undefined }));
                }}
                className={cn(
                  'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container text-sm',
                  profileErrors.major ? 'border-coral-shape' : 'border-ink-navy',
                )}
              />
              {profileErrors.major && (
                <p className="mt-1 text-xs font-medium text-coral-shape" role="alert">
                  {profileErrors.major}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="profile-term" className="block text-xs font-semibold mb-1">
                Term <span className="text-coral-shape">*</span>
              </label>
              <input
                id="profile-term"
                type="text"
                value={term}
                onChange={(e) => {
                  setTerm(e.target.value);
                  if (profileErrors.term) setProfileErrors((p) => ({ ...p, term: undefined }));
                }}
                className={cn(
                  'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container text-sm',
                  profileErrors.term ? 'border-coral-shape' : 'border-ink-navy',
                )}
              />
              {profileErrors.term && (
                <p className="mt-1 text-xs font-medium text-coral-shape" role="alert">
                  {profileErrors.term}
                </p>
              )}
            </div>
          </div>
          <div>
            <label htmlFor="profile-university" className="block text-xs font-semibold mb-1">
              University <span className="text-coral-shape">*</span>
            </label>
            <input
              id="profile-university"
              type="text"
              value={university}
              onChange={(e) => {
                setUniversity(e.target.value);
                if (profileErrors.university) setProfileErrors((p) => ({ ...p, university: undefined }));
              }}
              className={cn(
                'w-full px-3 py-2 rounded-DEFAULT border-2 bg-white dark:bg-dark-surface-container text-sm',
                profileErrors.university ? 'border-coral-shape' : 'border-ink-navy',
              )}
            />
            {profileErrors.university && (
              <p className="mt-1 text-xs font-medium text-coral-shape" role="alert">
                {profileErrors.university}
              </p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm resize-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditOpen(false)} className="px-4 py-2 border-2 border-ink-navy rounded-DEFAULT text-sm font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 border-2 border-ink-navy bg-light-primary text-white rounded-DEFAULT text-sm font-semibold">
              Save changes
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={subjectOpen} onClose={() => setSubjectOpen(false)} title="Add subject">
        <form onSubmit={handleAddSubject} noValidate className="space-y-4">
          {subjectError && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-coral-shape" role="alert">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{subjectError}</span>
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (subjectError) setSubjectError(null);
                }}
                placeholder="MATH 240"
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm font-mono uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Color</label>
              <select
                value={color}
                onChange={(e) => setColor(e.target.value as SubjectColor)}
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm"
              >
                <option value="cobalt">Cobalt</option>
                <option value="kelly">Kelly Green</option>
                <option value="sun">Sun Yellow</option>
                <option value="coral">Coral Red</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Subject name</label>
            <input
              type="text"
              value={subName}
              onChange={(e) => {
                setSubName(e.target.value);
                if (subjectError) setSubjectError(null);
              }}
              placeholder="Linear Algebra"
              required
              className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Instructor</label>
              <input
                type="text"
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                placeholder="Prof. Rivera"
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Room</label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="Hall 102"
                className="w-full px-3 py-2 rounded-DEFAULT border-2 border-ink-navy bg-white dark:bg-dark-surface-container text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setSubjectOpen(false)} className="px-4 py-2 border-2 border-ink-navy rounded-DEFAULT text-sm font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 border-2 border-ink-navy bg-light-primary text-white rounded-DEFAULT text-sm font-semibold">
              Add subject
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        open={Boolean(deletingSubject)}
        onClose={() => setDeletingSubject(null)}
        onConfirm={() => {
          if (deletingSubject) deleteSubject(deletingSubject.id);
        }}
        title="Remove enrolled subject?"
        confirmLabel="Remove subject"
        itemLabel={deletingSubject ? `${deletingSubject.code} — ${deletingSubject.name}` : ''}
        description={
          deletingSubject
            ? (() => {
                const count = state.studyRecords.filter((r) => r.subjectId === deletingSubject.id).length;
                return count > 0
                  ? `${count} historical study session${count === 1 ? '' : 's'} linked to ${deletingSubject.code} will be safely preserved in your history (not deleted). Charts and filters will update immediately.`
                  : 'This subject has no logged study sessions yet and will be removed from your active list.';
              })()
            : undefined
        }
      />
    </div>
  );
}
