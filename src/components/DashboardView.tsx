import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Bookmark,
  CheckCircle2,
  Circle,
  Cloud,
  LogIn,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { SUBJECTS_DATA } from '../data/curriculumData';
import { ICSE_FLASHCARDS } from '../data/flashcardsData';
import { CloudSyncStatus } from '../hooks/useProgressStore';
import {
  AppRoute,
  StudentAccountProfile,
  StudentProgressState,
  SubjectId,
} from '../types/conceptverse';
import { AnimatedMasteryRing } from './AnimatedMasteryRing';
import { FocusTimerWidget } from './FocusTimerWidget';
import { SelfAnalysisView } from './SelfAnalysisView';

interface DashboardViewProps {
  progress: StudentProgressState;
  studentProfile: StudentAccountProfile | null;
  cloudSyncStatus: CloudSyncStatus;
  initialTab?: 'overview' | 'analysis';
  onNavigate: (route: AppRoute) => void;
  onOpenSubject: (subjectId: SubjectId) => void;
  onOpenLab: (labId: string) => void;
  onResumeWhereLeftOff: () => void;
  onAddNote: (title: string, subjectId: SubjectId, content: string) => void;
  onDeleteNote: (id: string) => void;
  onAddGoal: (title: string, subjectId: SubjectId, targetDate: string) => void;
  onToggleGoal: (id: string) => void;
  onDeleteGoal: (id: string) => void;
  onSolveDailyChallenge: () => void;
  onAddStudyMinutes: (minutes: number) => void;
  onResetProgress: (restoreDemo: boolean) => void;
  onAskTutor: (prompt: string, subjectId?: SubjectId) => void;
}

const LAB_TITLES: Record<string, string> = {
  'phys-plane-mirror': 'Plane Mirror Reflection',
  'phys-spherical-mirror': 'Spherical Mirrors',
  'phys-refraction': 'Refraction & Snell’s Law',
  'phys-lens': 'Convex & Concave Lenses',
  'phys-circuit': 'Electricity Circuit Lab',
  'phys-calorimetry': 'Heat & Calorimetry',
  'phys-motion': 'Motion & Kinematics Lab',
  'phys-sound': 'Sound Wave Lab',
  'chem-atom': 'Atomic Structure (Bohr)',
  'chem-periodic': 'Periodic Table Explorer',
  'chem-balance': 'Chemical Equation Balancer',
  'chem-electrolysis': 'Electrolysis of Water & Brine',
  'chem-separation': 'Separation Techniques',
  'chem-gas': 'Gas Laws Laboratory',
  'bio-cell': 'Plant & Animal Cell Explorer',
  'bio-systems': 'Human Body Systems',
  'bio-photosynthesis': 'Photosynthesis & Respiration',
  'bio-skin': 'Human Skin Cross-Section',
  'bio-microscope': 'Compound Microscope Sim',
  'math-coordinate': 'Coordinate Geometry Plotter',
  'math-geometry': 'Triangle & Circle Geometry',
  'math-graph': 'Linear & Quadratic Plotter',
  'math-trig': 'Trigonometry Explorer',
  'math-mensuration': '2D & 3D Mensuration Lab',
  'math-probability': 'Probability Simulator',
  'math-stats': 'Statistics Laboratory',
  'cs-python': 'Python Restricted Playground',
  'cs-flowchart': 'Flowchart Builder & Runner',
  'cs-logic': 'Digital Logic Gates Lab',
  'cs-binary': 'Binary & Hex Explorer',
  'cs-arduino': 'Arduino & ESP32 Virtual Lab',
};

const ROUTE_LABELS: Record<AppRoute, string> = {
  landing: 'ConceptVerse Home',
  dashboard: 'Student Dashboard',
  subjects: 'Subject Universe',
  labs: 'Virtual Laboratories',
  practice: 'Practice & 3D Flashcards',
  discovery: 'Concept Map & Glossary',
  studio: 'Invention & AI Studio',
  login: 'Student Portal',
};

export function DashboardView({
  progress,
  studentProfile,
  cloudSyncStatus,
  initialTab = 'overview',
  onNavigate,
  onOpenSubject,
  onOpenLab,
  onResumeWhereLeftOff,
  onAddNote,
  onDeleteNote,
  onAddGoal,
  onToggleGoal,
  onDeleteGoal,
  onSolveDailyChallenge,
  onAddStudyMinutes,
  onResetProgress,
  onAskTutor,
}: DashboardViewProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'analysis'>(initialTab);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSubject, setNoteSubject] = useState<SubjectId>('physics');
  const [noteContent, setNoteContent] = useState('');

  const [goalTitle, setGoalTitle] = useState('');
  const [goalSubject, setGoalSubject] = useState<SubjectId>('mathematics');
  const [goalDate, setGoalDate] = useState('2026-12-20');

  const [dailyChoice, setDailyChoice] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const totalChapters = SUBJECTS_DATA.reduce((sum, s) => sum + s.chapters.length, 0);
  const chapterPct = totalChapters > 0 ? Math.round((progress.completedChapterIds.length / totalChapters) * 100) : 0;
  const labPct = Math.round((progress.visitedLabIds.length / 31) * 100);
  const flashcardPct = Math.round((progress.masteredFlashcardIds.length / ICSE_FLASHCARDS.length) * 100);

  const badges = [
    {
      name: 'First Experiment',
      earned: progress.visitedLabIds.length >= 1,
      criteria: 'Explore at least 1 virtual laboratory',
    },
    {
      name: 'Lab Scientist',
      earned: progress.visitedLabIds.length >= 4,
      criteria: 'Experiment in 4 or more virtual labs',
    },
    {
      name: 'Concept Builder',
      earned: progress.completedChapterIds.length >= 3,
      criteria: 'Complete 3 ICSE chapter modules',
    },
    {
      name: 'Flashcard Ace',
      earned: progress.masteredFlashcardIds.length >= 5 || progress.dailyChallengeSolved,
      criteria: 'Master 5 flashcards or solve the daily challenge',
    },
  ];

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    onAddNote(noteTitle, noteSubject, noteContent);
    setNoteTitle('');
    setNoteContent('');
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    onAddGoal(goalTitle, goalSubject, goalDate);
    setGoalTitle('');
  };

  const resumeLabel =
    progress.lastRoute === 'labs' && progress.lastLabId
      ? LAB_TITLES[progress.lastLabId] || progress.lastLabId
      : progress.lastRoute === 'subjects'
        ? SUBJECTS_DATA.find((s) => s.id === progress.lastSubjectId)?.name || 'Subject Universe'
        : ROUTE_LABELS[progress.lastRoute] || 'Virtual Laboratories';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header row with Cloud Account Status & Reset Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
            {studentProfile ? (
              <>
                <Cloud className="w-3.5 h-3.5" />
                {studentProfile.classLevel}
                {studentProfile.schoolName ? ` · ${studentProfile.schoolName}` : ''} ·{' '}
                {cloudSyncStatus === 'saving'
                  ? 'Saving to cloud...'
                  : cloudSyncStatus === 'loading'
                    ? 'Syncing database...'
                    : 'Cloud Synced'}
              </>
            ) : progress.isDemoData ? (
              'Guest Preview Profile · Sign in to save progress across devices'
            ) : (
              'Local Guest Progress · Sign in to sync to your student cloud database'
            )}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white">
            Welcome back, {studentProfile ? studentProfile.displayName.split(' ')[0] : 'Explorer'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!studentProfile && (
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition-colors cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In & Sync Cloud
            </button>
          )}
          {confirmReset ? (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-600 dark:text-slate-300">Reset progress?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress(false);
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-500 cursor-pointer"
              >
                Clear All
              </button>
              {!studentProfile && (
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress(true);
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 font-medium cursor-pointer"
                >
                  Restore Demo
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Progress
            </button>
          )}
        </div>
      </div>

      {/* Dashboard View Switcher: Overview & Planner vs Self-Analysis & AI Coach */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-[#0D1322]">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-white dark:bg-sky-600 text-slate-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            Overview &amp; Revision Planner
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('analysis')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'analysis'
                ? 'bg-white dark:bg-sky-600 text-slate-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            Self-Analysis &amp; AI Coach
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            onAskTutor(
              'Help me build a sharp revision strategy for my upcoming ICSE exams based on Physics, Chemistry, and Mathematics.'
            )
          }
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Ask Gemini Doubt Tutor
        </button>
      </div>

      {activeTab === 'analysis' ? (
        <SelfAnalysisView
          progress={progress}
          studentProfile={studentProfile}
          onNavigate={onNavigate}
          onOpenSubject={onOpenSubject}
          onAddGoal={onAddGoal}
          onAskTutor={onAskTutor}
        />
      ) : (
        <div className="space-y-10">
      {/* RESUME WHERE YOU LEFT OFF SPOTLIGHT */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="p-6 rounded-2xl border border-sky-500/40 bg-gradient-to-r from-sky-50/90 via-white to-indigo-50/70 dark:from-[#0C1B33] dark:via-[#0D1322] dark:to-[#11172E] flex flex-col md:flex-row md:items-center justify-between gap-5"
      >
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Continue From Where You Left Off
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
            {resumeLabel}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {studentProfile
              ? 'Your active workspace is saved to your student cloud database—jump straight back in.'
              : 'Sign in with Google so this resume pointer follows you across laptops, tablets, and home sessions.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={onResumeWhereLeftOff}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Resume Session <ArrowRight className="w-4 h-4" />
          </motion.button>
          <button
            type="button"
            onClick={() => onNavigate('practice')}
            className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-900 cursor-pointer"
          >
            Open 3D Flashcards
          </button>
        </div>
      </motion.div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Learning Streak</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-950 dark:text-white mt-2">
            {progress.streakDays} <span className="text-sm font-sans font-normal text-slate-500">days</span>
          </p>
        </div>
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Completed Modules</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-950 dark:text-white mt-2">
            {progress.completedChapterIds.length}{' '}
            <span className="text-sm font-sans font-normal text-slate-500">/ {totalChapters}</span>
          </p>
        </div>
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Virtual Labs Explored</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-950 dark:text-white mt-2">
            {progress.visitedLabIds.length}{' '}
            <span className="text-sm font-sans font-normal text-slate-500">/ 31</span>
          </p>
        </div>
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322]">
          <p className="text-xs text-slate-500 dark:text-slate-400">Study Time Logged</p>
          <p className="font-mono tabular-nums text-3xl font-semibold text-slate-950 dark:text-white mt-2">
            {progress.learningMinutes} <span className="text-sm font-sans font-normal text-slate-500">min</span>
          </p>
        </div>
      </div>

      {/* Animated SVG Mastery Rings Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322]">
          <AnimatedMasteryRing
            percent={chapterPct}
            label="ICSE Syllabus Modules"
            sublabel={`${progress.completedChapterIds.length} of ${totalChapters} completed`}
            accentHex="#0284c7"
          />
        </div>
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322]">
          <AnimatedMasteryRing
            percent={labPct}
            label="Virtual Labs Explored"
            sublabel={`${progress.visitedLabIds.length} of 31 instruments tested`}
            accentHex="#10b981"
          />
        </div>
        <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322]">
          <AnimatedMasteryRing
            percent={flashcardPct}
            label="3D Formula Flashcards"
            sublabel={`${progress.masteredFlashcardIds.length} of ${ICSE_FLASHCARDS.length} mastered`}
            accentHex="#6366f1"
          />
        </div>
      </div>

      {/* Main 2-column workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left 7 cols: Subject Progress, Daily Challenge, Recent Labs */}
        <div className="lg:col-span-7 space-y-8">
          {/* Subject Progress */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                Subject Mastery Progress
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('subjects')}
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Open All Subjects
              </button>
            </div>
            <div className="space-y-4">
              {SUBJECTS_DATA.map((subject) => {
                const done = subject.chapters.filter((c) => progress.completedChapterIds.includes(c.id)).length;
                const pct = Math.round((done / subject.chapters.length) * 100);
                return (
                  <button
                    key={subject.id}
                    type="button"
                    onClick={() => onOpenSubject(subject.id)}
                    className="w-full text-left group space-y-1.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-800 dark:text-slate-200 group-hover:text-sky-600 dark:group-hover:text-sky-400">
                        {subject.name}
                      </span>
                      <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                        {done}/{subject.chapters.length} modules · {pct}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(4, pct)}%` }}
                        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                        style={{ backgroundColor: subject.accentHex }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daily Curiosity Challenge */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-amber-600 dark:text-amber-400">Daily Curiosity Challenge · Physics & Optics</p>
                <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white mt-0.5">
                  Predict Before Testing
                </h2>
              </div>
              {progress.dailyChallengeSolved && (
                <motion.span
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-xs font-semibold text-emerald-600 dark:text-emerald-400"
                >
                  Completed
                </motion.span>
              )}
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300">
              A ray of light passes from water (n = 1.33) into crown glass (n = 1.52) at an angle of incidence of 45°. Which way does the ray bend?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                'Towards the normal (angle of refraction < 45°)',
                'Away from the normal (angle of refraction > 45°)',
                'Undergoes Total Internal Reflection',
                'Passes straight without bending',
              ].map((opt, idx) => {
                const picked = dailyChoice === idx;
                const isCorrect = idx === 0;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setDailyChoice(idx);
                      if (idx === 0) onSolveDailyChallenge();
                    }}
                    className={`text-left p-3.5 rounded-lg border text-xs sm:text-sm transition-colors cursor-pointer ${
                      picked
                        ? isCorrect
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100'
                          : 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100'
                        : 'border-slate-200 dark:border-slate-800 hover:border-sky-500/60 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {dailyChoice !== null && (
              <motion.p
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-slate-600 dark:text-slate-400"
              >
                {dailyChoice === 0
                  ? 'Correct! Glass (1.52) is optically denser than water (1.33), so light slows down and bends towards the normal (r ≈ 38.2°).'
                  : 'Not quite—since n₂ (1.52) > n₁ (1.33), light enters a denser medium, slows down, and bends towards the normal. Verify it inside the Refraction Lab!'}
              </motion.p>
            )}
          </div>

          {/* Recently Visited Labs & Recommended Next */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4">
            <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              Recently Visited Labs & Next Recommendations
            </h2>
            {progress.visitedLabIds.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No labs visited yet. Launch your first interactive simulation below.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {progress.visitedLabIds.slice(0, 4).map((labId) => (
                  <motion.button
                    key={labId}
                    type="button"
                    whileHover={{ y: -2 }}
                    onClick={() => onOpenLab(labId)}
                    className="flex items-center justify-between p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-sky-500/60 text-left transition-colors cursor-pointer"
                  >
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {LAB_TITLES[labId] || labId}
                    </span>
                    <ArrowRight className="w-4 h-4 text-sky-500 shrink-0 ml-2" />
                  </motion.button>
                ))}
              </div>
            )}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenLab('phys-refraction')}
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Recommended: Snell’s Law Lab
              </button>
              <span className="text-slate-400">·</span>
              <button
                type="button"
                onClick={() => onOpenLab('chem-electrolysis')}
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Recommended: Electrolysis Lab
              </button>
              <span className="text-slate-400">·</span>
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Try AI Teach-It-Back Rubric
              </button>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Pomodoro Focus Timer, Badges, Revision Goals, Personal Notes */}
        <div className="lg:col-span-5 space-y-8">
          {/* Deep Focus Pomodoro Timer */}
          <FocusTimerWidget onCompleteSession={onAddStudyMinutes} />

          {/* Achievement Badges */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4">
            <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              Achievement Milestones
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {badges.map((badge) => (
                <div
                  key={badge.name}
                  className={`p-3.5 rounded-lg border ${
                    badge.earned
                      ? 'border-sky-500/40 bg-sky-50/70 dark:bg-sky-950/30'
                      : 'border-slate-200 dark:border-slate-800 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Award className={`w-4 h-4 ${badge.earned ? 'text-sky-600 dark:text-sky-400' : 'text-slate-400'}`} />
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">{badge.name}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1.5">{badge.criteria}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Personal Revision Planner */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4">
            <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              Revision Planner & Goals
            </h2>
            <form onSubmit={handleSaveGoal} className="space-y-2.5">
              <input
                type="text"
                maxLength={160}
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="Add a study goal (e.g., Practice 10 quadratic numericals)"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
              <div className="flex gap-2">
                <select
                  value={goalSubject}
                  onChange={(e) => setGoalSubject(e.target.value as SubjectId)}
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                >
                  {SUBJECTS_DATA.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                <input
                  type="date"
                  value={goalDate}
                  onChange={(e) => setGoalDate(e.target.value)}
                  className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </form>

            <div className="space-y-2">
              {progress.goals.length === 0 ? (
                <p className="text-xs text-slate-500">No active revision goals. Add one above.</p>
              ) : (
                progress.goals.map((g) => (
                  <div
                    key={g.id}
                    className="flex items-start justify-between gap-2 p-3 rounded-lg border border-slate-200 dark:border-slate-800"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleGoal(g.id)}
                      className="flex items-start gap-2.5 text-left cursor-pointer"
                    >
                      {g.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className={`text-sm ${g.completed ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                          {g.title}
                        </p>
                        <p className="text-[11px] text-slate-500">Due {g.targetDate}</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      aria-label="Delete goal"
                      onClick={() => onDeleteGoal(g.id)}
                      className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Saved Personal Study Notes */}
          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4">
            <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              Saved Study Notes
            </h2>
            <form onSubmit={handleSaveNote} className="space-y-2.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={120}
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note heading..."
                  className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                />
                <select
                  value={noteSubject}
                  onChange={(e) => setNoteSubject(e.target.value as SubjectId)}
                  className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                >
                  {SUBJECTS_DATA.map((s) => (
                    <option key={s.id} value={s.id}>{s.shortName}</option>
                  ))}
                </select>
              </div>
              <textarea
                rows={2}
                maxLength={2000}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Write a formula trick, key definition, or lab observation..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 cursor-pointer"
              >
                {studentProfile ? 'Save Note to Cloud' : 'Save Note Locally'}
              </button>
            </form>

            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {progress.notes.length === 0 ? (
                <p className="text-xs text-slate-500">No personal notes saved yet.</p>
              ) : (
                progress.notes.map((n) => (
                  <div
                    key={n.id}
                    className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{n.title}</p>
                      <button
                        type="button"
                        aria-label="Delete note"
                        onClick={() => onDeleteNote(n.id)}
                        className="text-slate-400 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{n.content}</p>
                    <p className="text-[11px] text-slate-400">{n.updatedAt}</p>
                  </div>
                ))
              )}
            </div>

            {progress.bookmarkedChapterIds.length > 0 && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Bookmark className="w-3.5 h-3.5 text-amber-500" />
                  Bookmarked Chapters ({progress.bookmarkedChapterIds.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {progress.bookmarkedChapterIds.map((chId) => {
                    const subj = SUBJECTS_DATA.find((s) => s.chapters.some((c) => c.id === chId));
                    const chap = subj?.chapters.find((c) => c.id === chId);
                    if (!subj || !chap) return null;
                    return (
                      <button
                        key={chId}
                        type="button"
                        onClick={() => onOpenSubject(subj.id)}
                        className="text-xs text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        {chap.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
        </div>
      )}
    </div>
  );
}
