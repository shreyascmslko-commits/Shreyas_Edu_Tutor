import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { DashboardView } from './components/DashboardView';
import { DiscoveryView } from './components/DiscoveryView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GeminiDoubtChatbot } from './components/GeminiDoubtChatbot';
import { LAB_CATALOG, LabsHub } from './components/LabsHub';
import { LandingPage } from './components/LandingPage';
import { LayoutShell } from './components/LayoutShell';
import { LoginView } from './components/LoginView';
import { PracticeView } from './components/PracticeView';
import { QuickSearchPalette } from './components/QuickSearchPalette';
import { StartupIntro } from './components/StartupIntro';
import { StudioAndAIView } from './components/StudioAndAIView';
import { SubjectsView } from './components/SubjectsView';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SUBJECTS_DATA } from './data/curriculumData';
import { useProgressStore } from './hooks/useProgressStore';
import { AppRoute, SubjectId } from './types/conceptverse';

function ConceptVerseShell() {
  const { user, authReady } = useAuth();
  const store = useProgressStore(user, authReady);

  const [route, setRoute] = useState<AppRoute>('landing');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('physics');
  const [activeLabId, setActiveLabId] = useState<string | null>(null);
  const [practiceSubject, setPracticeSubject] = useState<SubjectId | 'all'>('all');
  const [dashboardInitialTab, setDashboardInitialTab] = useState<'overview' | 'analysis'>('overview');
  const [searchOpen, setSearchOpen] = useState(false);

  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorPendingPrompt, setTutorPendingPrompt] = useState<string | null>(null);
  const [tutorSubjectOverride, setTutorSubjectOverride] = useState<SubjectId | null>(null);
  const [introReplayKey, setIntroReplayKey] = useState(0);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const stored = window.localStorage.getItem('conceptverse_theme');
      if (stored === 'light') return false;
      if (stored === 'dark') return true;
    } catch {
      // default dark
    }
    return true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('conceptverse_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Global Cmd+K / Ctrl+K shortcut for Smart Search Palette
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // Automatically record where the student left off for seamless cloud resume
  useEffect(() => {
    if (route !== 'landing' && route !== 'login') {
      store.updateResumePoint(route, selectedSubject, activeLabId);
    }
  }, [route, selectedSubject, activeLabId, store.updateResumePoint]);

  const handleNavigate = useCallback((next: AppRoute) => {
    if (next === 'labs') setActiveLabId(null);
    if (next === 'dashboard') setDashboardInitialTab('overview');
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenSelfAnalysis = useCallback(() => {
    setDashboardInitialTab('analysis');
    setRoute('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenSubject = useCallback((subjectId: SubjectId) => {
    setSelectedSubject(subjectId);
    setRoute('subjects');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenLab = useCallback((labId: string) => {
    setActiveLabId(labId);
    setRoute('labs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenPractice = useCallback((subjectId: SubjectId | 'all') => {
    setPracticeSubject(subjectId);
    setRoute('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAskTutor = useCallback((prompt: string, subjectId?: SubjectId) => {
    if (subjectId) setTutorSubjectOverride(subjectId);
    setTutorPendingPrompt(prompt);
    setTutorOpen(true);
  }, []);

  const handleResumeWhereLeftOff = useCallback(() => {
    const targetRoute =
      store.progress.lastRoute === 'landing' || store.progress.lastRoute === 'login'
        ? 'dashboard'
        : store.progress.lastRoute;
    setSelectedSubject(store.progress.lastSubjectId || 'physics');
    setActiveLabId(targetRoute === 'labs' ? store.progress.lastLabId : null);
    setRoute(targetRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [store.progress.lastLabId, store.progress.lastRoute, store.progress.lastSubjectId]);

  // Compute real-time context awareness label for the Gemini Doubt Tutor
  const activeContextLabel = useMemo(() => {
    if (route === 'labs' && activeLabId) {
      const lab = LAB_CATALOG.find((l) => l.id === activeLabId);
      return lab ? `${lab.discipline} · ${lab.title}` : 'Virtual Laboratories';
    }
    if (route === 'subjects') {
      const subj = SUBJECTS_DATA.find((s) => s.id === selectedSubject);
      return subj ? `${subj.name} (ICSE)` : 'Subject Universe';
    }
    if (route === 'practice') return 'ICSE Practice & 3D Flashcards';
    if (route === 'dashboard') {
      return dashboardInitialTab === 'analysis' ? 'Student Self-Analysis' : 'Student Dashboard';
    }
    if (route === 'discovery') return 'Concept Map & Glossary';
    if (route === 'studio') return 'Invention & AI Studio';
    return 'ConceptVerse · ICSE Classes 9 & 10';
  }, [route, activeLabId, selectedSubject, dashboardInitialTab]);

  const activeTutorSubjectId: SubjectId = useMemo(() => {
    if (tutorSubjectOverride) return tutorSubjectOverride;
    if (route === 'labs' && activeLabId) {
      if (activeLabId.startsWith('phys-')) return 'physics';
      if (activeLabId.startsWith('chem-')) return 'chemistry';
      if (activeLabId.startsWith('bio-')) return 'biology';
      if (activeLabId.startsWith('math-')) return 'mathematics';
      if (activeLabId.startsWith('cs-')) return 'robotics_ai';
    }
    return selectedSubject;
  }, [tutorSubjectOverride, route, activeLabId, selectedSubject]);

  return (
    <>
      <StartupIntro forceShowKey={introReplayKey} />

      <LayoutShell
        activeRoute={route}
        onNavigate={handleNavigate}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        studentProfile={store.studentProfile}
        onOpenSearch={() => setSearchOpen(true)}
      >
        <QuickSearchPalette
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onNavigate={handleNavigate}
          onOpenSubject={handleOpenSubject}
          onOpenLab={handleOpenLab}
          onAskTutor={handleAskTutor}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {route === 'landing' && (
              <LandingPage
                studentProfile={store.studentProfile}
                onNavigate={handleNavigate}
                onOpenSubject={handleOpenSubject}
                onOpenLab={handleOpenLab}
                onOpenSearch={() => setSearchOpen(true)}
                onOpenSelfAnalysis={handleOpenSelfAnalysis}
                onOpenTutor={() => setTutorOpen(true)}
                onReplayIntro={() => setIntroReplayKey((k) => k + 1)}
                onResumeWhereLeftOff={handleResumeWhereLeftOff}
              />
            )}

            {route === 'login' && (
              <LoginView
                progress={store.progress}
                studentProfile={store.studentProfile}
                cloudSyncStatus={store.cloudSyncStatus}
                cloudError={store.cloudError}
                onUpdateProfile={store.updateStudentProfile}
                onResumeWhereLeftOff={handleResumeWhereLeftOff}
                onNavigate={handleNavigate}
              />
            )}

            {route === 'dashboard' && (
              <DashboardView
                progress={store.progress}
                studentProfile={store.studentProfile}
                cloudSyncStatus={store.cloudSyncStatus}
                initialTab={dashboardInitialTab}
                onNavigate={handleNavigate}
                onOpenSubject={handleOpenSubject}
                onOpenLab={handleOpenLab}
                onResumeWhereLeftOff={handleResumeWhereLeftOff}
                onAddNote={store.addNote}
                onDeleteNote={store.deleteNote}
                onAddGoal={store.addGoal}
                onToggleGoal={store.toggleGoal}
                onDeleteGoal={store.deleteGoal}
                onSolveDailyChallenge={store.solveDailyChallenge}
                onAddStudyMinutes={store.addStudyMinutes}
                onResetProgress={store.resetProgress}
                onAskTutor={handleAskTutor}
              />
            )}

            {route === 'subjects' && (
              <SubjectsView
                selectedSubjectId={selectedSubject}
                onSelectSubject={setSelectedSubject}
                progress={store.progress}
                onToggleChapterComplete={store.toggleChapterComplete}
                onToggleBookmark={store.toggleBookmark}
                onOpenLab={handleOpenLab}
                onOpenPractice={handleOpenPractice}
              />
            )}

            {route === 'labs' && (
              <LabsHub
                activeLabId={activeLabId}
                onSelectLab={setActiveLabId}
                visitedLabIds={store.progress.visitedLabIds}
                onRecordLabVisit={store.recordLabVisit}
              />
            )}

            {route === 'practice' && (
              <PracticeView
                initialSubjectFilter={practiceSubject}
                progress={store.progress}
                onRecordQuizAttempt={store.recordQuizAttempt}
                onRemoveMistake={store.removeMistake}
                onToggleFlashcardMastered={store.toggleFlashcardMastered}
              />
            )}

            {route === 'discovery' && <DiscoveryView onOpenLab={handleOpenLab} />}

            {route === 'studio' && (
              <StudioAndAIView
                userProjects={store.progress.userProjects}
                onAddProject={store.addProject}
                onOpenDiscovery={() => handleNavigate('discovery')}
              />
            )}
          </motion.div>
        </AnimatePresence>

        <GeminiDoubtChatbot
          open={tutorOpen}
          onOpenChange={(next) => {
            setTutorOpen(next);
            if (!next) setTutorSubjectOverride(null);
          }}
          activeContextLabel={activeContextLabel}
          activeSubjectId={activeTutorSubjectId}
          pendingPrompt={tutorPendingPrompt}
          onClearPendingPrompt={() => setTutorPendingPrompt(null)}
          onSaveToNotes={store.addNote}
        />
      </LayoutShell>
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <ConceptVerseShell />
        </AuthProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
