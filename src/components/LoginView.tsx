import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cloud,
  FlaskConical,
  LogOut,
  Save,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CloudSyncStatus } from '../hooks/useProgressStore';
import {
  AppRoute,
  StudentAccountProfile,
  StudentClassLevel,
  StudentProgressState,
} from '../types/conceptverse';

interface LoginViewProps {
  progress: StudentProgressState;
  studentProfile: StudentAccountProfile | null;
  cloudSyncStatus: CloudSyncStatus;
  cloudError: string | null;
  onUpdateProfile: (updates: {
    displayName: string;
    classLevel: StudentClassLevel;
    schoolName: string;
  }) => Promise<void>;
  onResumeWhereLeftOff: () => void;
  onNavigate: (route: AppRoute) => void;
}

const ROUTE_LABELS: Record<AppRoute, string> = {
  landing: 'ConceptVerse Home',
  dashboard: 'Student Dashboard',
  subjects: 'Subject Universe',
  labs: 'Virtual Laboratories',
  practice: 'Practice & Mock Tests',
  discovery: 'Concept Map & Glossary',
  studio: 'Invention & AI Studio',
  login: 'Student Portal',
};

export function LoginView({
  progress,
  studentProfile,
  cloudSyncStatus,
  cloudError,
  onUpdateProfile,
  onResumeWhereLeftOff,
  onNavigate,
}: LoginViewProps) {
  const { user, authReady, signingIn, authError, signInWithGoogle, signOutStudent } = useAuth();

  const [displayName, setDisplayName] = useState(studentProfile?.displayName || '');
  const [classLevel, setClassLevel] = useState<StudentClassLevel>(studentProfile?.classLevel || 'Class 9 ICSE');
  const [schoolName, setSchoolName] = useState(studentProfile?.schoolName || '');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (studentProfile) {
      setDisplayName(studentProfile.displayName);
      setClassLevel(studentProfile.classLevel);
      setSchoolName(studentProfile.schoolName);
    }
  }, [studentProfile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateProfile({ displayName, classLevel, schoolName });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2400);
  };

  return (
    <div className="relative overflow-hidden py-12 sm:py-16">
      {/* Subtle architectural orbital backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-40 dark:opacity-55"
      >
        <svg className="w-full h-full" viewBox="0 0 1440 720" fill="none">
          <motion.circle
            cx="260"
            cy="320"
            r="220"
            stroke="url(#loginOrbitGrad)"
            strokeWidth="1"
            strokeDasharray="6 8"
            animate={{ rotate: 360 }}
            transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '260px 320px' }}
          />
          <motion.circle
            cx="260"
            cy="320"
            r="140"
            stroke="url(#loginOrbitGrad)"
            strokeWidth="1"
            animate={{ rotate: -360 }}
            transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '260px 320px' }}
          />
          <defs>
            <linearGradient id="loginOrbitGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#818cf8" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.55" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Showcase Panel */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0D1322]/90 backdrop-blur-md p-8 sm:p-10 flex flex-col justify-between space-y-8"
          >
            <div className="space-y-5">
              <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
                ConceptVerse Student Account · Cloud Progress Sync
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 dark:text-white leading-tight [text-wrap:balance]">
                Begin every study session right where you left off.
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Sign in with your Google student account to store your completed ICSE chapters, 31 virtual laboratory visits, formula flashcard mastery, mistake notebook, revision goals, and invention studio blueprints securely in the cloud.
              </p>
            </div>

            {/* Interactive Animated Orbital Atom & Prism Emblem */}
            <div className="relative rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-950 p-6 overflow-hidden">
              <svg viewBox="0 0 460 190" className="w-full h-40">
                <defs>
                  <linearGradient id="beamCyan" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.95" />
                  </linearGradient>
                  <linearGradient id="prismGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0.15" />
                  </linearGradient>
                </defs>

                {/* Atom orbital rings */}
                <g transform="translate(115, 95)">
                  <motion.ellipse
                    rx="68"
                    ry="24"
                    stroke="#38bdf8"
                    strokeOpacity="0.5"
                    strokeWidth="1.25"
                    fill="none"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
                  />
                  <motion.ellipse
                    rx="68"
                    ry="24"
                    stroke="#818cf8"
                    strokeOpacity="0.55"
                    strokeWidth="1.25"
                    fill="none"
                    transform="rotate(60)"
                    animate={{ rotate: [60, 420] }}
                    transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
                  />
                  <motion.ellipse
                    rx="68"
                    ry="24"
                    stroke="#34d399"
                    strokeOpacity="0.5"
                    strokeWidth="1.25"
                    fill="none"
                    transform="rotate(120)"
                    animate={{ rotate: [120, -240] }}
                    transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
                  />
                  <circle r="11" fill="#38bdf8" />
                  <circle r="18" stroke="#38bdf8" strokeOpacity="0.3" strokeWidth="1" fill="none" />
                </g>

                {/* Dispersion prism & spectrum */}
                <line x1="205" y1="95" x2="270" y2="95" stroke="url(#beamCyan)" strokeWidth="2.5" />
                <polygon
                  points="305,40 260,145 350,145"
                  fill="url(#prismGrad)"
                  stroke="#7dd3fc"
                  strokeWidth="1.5"
                />
                <motion.line
                  x1="330"
                  y1="95"
                  x2="445"
                  y2="62"
                  stroke="#f43f5e"
                  strokeWidth="2"
                  initial={{ pathLength: 0.4, opacity: 0.6 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 2.2, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
                />
                <motion.line
                  x1="332"
                  y1="100"
                  x2="445"
                  y2="86"
                  stroke="#fbbf24"
                  strokeWidth="2"
                  initial={{ pathLength: 0.5, opacity: 0.65 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 2.4, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
                />
                <motion.line
                  x1="335"
                  y1="105"
                  x2="445"
                  y2="112"
                  stroke="#34d399"
                  strokeWidth="2"
                  initial={{ pathLength: 0.55, opacity: 0.7 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 2.6, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
                />
                <motion.line
                  x1="338"
                  y1="110"
                  x2="445"
                  y2="138"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  initial={{ pathLength: 0.45, opacity: 0.65 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 2.8, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
                />
              </svg>
              <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>Bohr Quantum Orbitals</span>
                <span>Snell Dispersion · ICSE Optics</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="space-y-1">
                <Cloud className="w-4 h-4 text-sky-500" />
                <p className="text-xs font-semibold text-slate-900 dark:text-white">Cloud Database</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Automatic sync across devices</p>
              </div>
              <div className="space-y-1">
                <FlaskConical className="w-4 h-4 text-emerald-500" />
                <p className="text-xs font-semibold text-slate-900 dark:text-white">Instant Resume</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Jump back to your last lab</p>
              </div>
              <div className="space-y-1">
                <ShieldCheck className="w-4 h-4 text-indigo-500" />
                <p className="text-xs font-semibold text-slate-900 dark:text-white">Owner-Private</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Only you can view your notes</p>
              </div>
            </div>
          </motion.div>

          {/* Right Auth / Signed-in Resume Card */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-8 sm:p-10 flex flex-col justify-between space-y-6"
          >
            {!authReady ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-sm text-slate-500 dark:text-slate-400">Checking your student session...</p>
              </div>
            ) : !user ? (
              <div className="space-y-7 my-auto">
                <div className="space-y-2">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
                    Student Sign In
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    Use Google Sign-In to create or unlock your personal ConceptVerse learning workspace. Your labs, quiz history, notes, flashcards, and goals sync automatically.
                  </p>
                </div>

                {authError && (
                  <div className="p-4 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-800 dark:text-rose-200">
                    {authError}
                  </div>
                )}

                <div className="space-y-3">
                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.99 }}
                    disabled={signingIn}
                    onClick={() => void signInWithGoogle()}
                    className="w-full flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="currentColor"
                        d="M21.35 11.1H12v2.92h5.35c-.23 1.5-1.74 4.4-5.35 4.4-3.22 0-5.85-2.67-5.85-5.95s2.63-5.95 5.85-5.95c1.83 0 3.06.78 3.76 1.45l2.56-2.47C16.67 3.98 14.54 3 12 3 7.03 3 3 7.03 3 12s4.03 9 9 9c5.2 0 8.64-3.65 8.64-8.8 0-.59-.06-1.04-.29-1.1z"
                      />
                    </svg>
                    {signingIn ? 'Opening Google Sign-In...' : 'Continue with Google'}
                  </motion.button>

                  <button
                    type="button"
                    onClick={() => onNavigate('dashboard')}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 font-medium text-sm transition-colors"
                  >
                    Continue in Guest Preview Mode
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
                  <p className="font-medium text-slate-700 dark:text-slate-300">What syncs to your student database?</p>
                  <ul className="space-y-1.5 list-disc pl-4">
                    <li>Exact resume point (last visited Virtual Lab, Subject Chapter, or Practice set)</li>
                    <li>Completed modules, quiz history, mistake notebook, and flashcard mastery</li>
                    <li>Personal study notes, revision planner goals, and Invention Studio blueprints</li>
                  </ul>
                  <p className="pt-2">
                    Need help? Contact founder Shreyas Chaturvedi at{' '}
                    <a
                      href="mailto:shreyas.cms.lko@gmail.com"
                      className="text-sky-600 dark:text-sky-400 hover:underline font-medium"
                    >
                      shreyas.cms.lko@gmail.com
                    </a>
                    .
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-3.5 min-w-0">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={studentProfile?.displayName || 'Student avatar'}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-full border border-slate-200 dark:border-slate-700 object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-sky-600 text-white font-display font-bold flex items-center justify-center text-lg shrink-0">
                        {(studentProfile?.displayName || user.displayName || 'S').slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5" />
                        Signed In ·{' '}
                        {cloudSyncStatus === 'saving'
                          ? 'Saving to Cloud...'
                          : cloudSyncStatus === 'loading'
                            ? 'Loading Cloud Data...'
                            : cloudSyncStatus === 'error'
                              ? 'Sync Warning'
                              : 'Cloud Synced'}
                      </p>
                      <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white truncate">
                        {studentProfile?.displayName || user.displayName || 'Student Explorer'}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void signOutStudent()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-rose-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>

                {cloudError && (
                  <div className="p-3.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-xs text-amber-900 dark:text-amber-200">
                    Cloud sync notice: {cloudError}
                  </div>
                )}

                {/* Resume Where You Left Off Card */}
                <div className="p-5 rounded-xl border border-sky-500/40 bg-sky-50/70 dark:bg-sky-950/25 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Resume Where You Left Off
                    </span>
                    <span className="font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300">
                      {progress.completedChapterIds.length} chapters · {progress.visitedLabIds.length} labs
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-200">
                    Last active workspace:{' '}
                    <span className="font-semibold text-slate-950 dark:text-white">
                      {ROUTE_LABELS[progress.lastRoute] || 'Student Dashboard'}
                    </span>
                    {progress.lastRoute === 'labs' && progress.lastLabId ? ` (${progress.lastLabId})` : ''}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={onResumeWhereLeftOff}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors"
                    >
                      Continue Learning
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('dashboard')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-900"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Open Dashboard
                    </button>
                  </div>
                </div>

                {/* Student Profile Editor (Saved to Firestore) */}
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                    Student Profile Settings
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Display Name</span>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Academic Class</span>
                      <select
                        value={classLevel}
                        onChange={(e) => setClassLevel(e.target.value as StudentClassLevel)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                      >
                        <option value="Class 9 ICSE">Class 9 ICSE</option>
                        <option value="Class 10 ICSE">Class 10 ICSE</option>
                        <option value="Other Board">Other Board</option>
                      </select>
                    </label>
                  </div>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      School Name (Optional)
                    </span>
                    <input
                      type="text"
                      maxLength={120}
                      placeholder="e.g., City Montessori School, Lucknow"
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 text-white transition-colors"
                    >
                      <Save className="w-3.5 h-3.5" />
                      Save Profile to Cloud
                    </button>
                    {profileSaved && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Saved
                      </span>
                    )}
                  </div>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
