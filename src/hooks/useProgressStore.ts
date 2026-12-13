import { useCallback, useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  AppRoute,
  InventionProject,
  MistakeRecord,
  RevisionGoal,
  SavedNote,
  StudentAccountProfile,
  StudentClassLevel,
  StudentProgressState,
  SubjectId,
} from '../types/conceptverse';
import {
  BLUEPRINT_LIMITS,
  clampString,
  clampStringArray,
  sanitizeClassLevel,
  sanitizeGoalPayload,
  sanitizeMistakes,
  sanitizeNotePayload,
  sanitizeProjectPayload,
  sanitizeQuizScores,
  sanitizeRoute,
} from '../utils/firestoreSanitizers';

const STORAGE_KEY = 'conceptverse_progress_v2';

export const DEMO_INITIAL_STATE: StudentProgressState = {
  isDemoData: true,
  streakDays: 6,
  learningMinutes: 145,
  lastRoute: 'labs',
  lastSubjectId: 'physics',
  lastLabId: 'phys-refraction',
  completedChapterIds: ['phys-optics', 'math-coord', 'chem-atomic', 'rob-python-algo'],
  visitedLabIds: ['phys-refraction', 'phys-spherical-mirror', 'chem-atom', 'math-trig', 'cs-arduino'],
  completedQuizIds: ['q-phys-1', 'q-math-1', 'q-chem-1'],
  bookmarkedChapterIds: ['phys-electricity', 'bio-photosynthesis'],
  masteredFlashcardIds: ['fc-phys-1', 'fc-chem-1', 'fc-math-1'],
  quizScores: [
    { date: '2026-12-08', subject: 'Physics', score: 4, total: 5 },
    { date: '2026-12-10', subject: 'Mathematics', score: 5, total: 5 },
    { date: '2026-12-11', subject: 'Chemistry', score: 4, total: 5 },
  ],
  mistakes: [
    {
      questionId: 'q-chem-3',
      prompt: 'A fixed mass of gas occupies 300 mL at 27°C. At constant pressure, what is its volume at 127°C?',
      subjectId: 'chemistry',
      topic: 'Gas Laws',
      chosenAnswer: '1411 mL',
      correctAnswer: '400 mL',
      explanation: 'Always convert Celsius to Kelvin first (300 K → 400 K) before applying Charles’s Law.',
      recordedAt: '2026-12-11',
    },
  ],
  notes: [
    {
      id: 'note-demo-1',
      title: 'Cartesian Sign Convention Shortcut',
      subjectId: 'physics',
      content: 'Object distance u is ALWAYS negative for real objects. Concave mirror/lens f is negative; Convex mirror/lens f is positive.',
      updatedAt: '2026-12-11',
    },
    {
      id: 'note-demo-2',
      title: 'Electrolysis Memory Key',
      subjectId: 'chemistry',
      content: 'RED CAT (Reduction at Cathode, negative electrode attracts cations like H+). AN OX (Oxidation at Anode, positive electrode attracts anions).',
      updatedAt: '2026-12-10',
    },
  ],
  goals: [
    { id: 'goal-1', title: 'Complete Snell’s Law & TIR virtual lab', subjectId: 'physics', targetDate: '2026-12-14', completed: false },
    { id: 'goal-2', title: 'Balance all 6 ICSE equations without hints', subjectId: 'chemistry', targetDate: '2026-12-15', completed: false },
    { id: 'goal-3', title: 'Review Quadratic Discriminant notes & quiz', subjectId: 'mathematics', targetDate: '2026-12-13', completed: true },
  ],
  userProjects: [],
  dailyChallengeSolved: false,
};

export const CLEAN_RESET_STATE: StudentProgressState = {
  isDemoData: false,
  streakDays: 1,
  learningMinutes: 0,
  lastRoute: 'dashboard',
  lastSubjectId: 'physics',
  lastLabId: null,
  completedChapterIds: [],
  visitedLabIds: [],
  completedQuizIds: [],
  bookmarkedChapterIds: [],
  masteredFlashcardIds: [],
  quizScores: [],
  mistakes: [],
  notes: [],
  goals: [],
  userProjects: [],
  dailyChallengeSolved: false,
};

export type CloudSyncStatus = 'local' | 'loading' | 'saving' | 'synced' | 'error';

function loadLocalProgress(): StudentProgressState {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...DEMO_INITIAL_STATE, ...JSON.parse(saved) };
    }
  } catch {
    // ignore storage errors
  }
  return DEMO_INITIAL_STATE;
}

export function useProgressStore(user: User | null, authReady: boolean) {
  const [progress, setProgress] = useState<StudentProgressState>(loadLocalProgress);
  const [studentProfile, setStudentProfile] = useState<StudentAccountProfile | null>(null);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<CloudSyncStatus>('local');
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [cloudLoadedUid, setCloudLoadedUid] = useState<string | null>(null);

  const saveTimerRef = useRef<number | null>(null);
  const progressRef = useRef<StudentProgressState>(progress);
  progressRef.current = progress;

  // Persist locally as offline cache whenever progress changes
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore quota errors
    }
  }, [progress]);

  // Load or initialize student profile in Firestore when authenticated
  useEffect(() => {
    if (!authReady) return;

    if (!user) {
      setStudentProfile(null);
      setCloudLoadedUid(null);
      setCloudSyncStatus('local');
      setCloudError(null);
      setProgress(loadLocalProgress());
      return;
    }

    let cancelled = false;
    const currentUser = user;
    const uid = currentUser.uid;

    async function hydrateFromCloud() {
      setCloudSyncStatus('loading');
      setCloudError(null);
      const studentPath = `students/${uid}`;
      const studentRef = doc(db, 'students', uid);

      try {
        const snap = await getDoc(studentRef);
        if (cancelled) return;

        if (snap.exists()) {
          const data = snap.data();

          // Load subcollections with ownerUid filter & limit(50) per security rules & quota guidelines
          const notesRef = collection(db, 'students', uid, 'notes');
          const goalsRef = collection(db, 'students', uid, 'goals');
          const projectsRef = collection(db, 'students', uid, 'projects');

          const [notesSnap, goalsSnap, projectsSnap] = await Promise.all([
            getDocs(query(notesRef, where('ownerUid', '==', uid), limit(50))).catch((e) =>
              handleFirestoreError(e, OperationType.LIST, `students/${uid}/notes`)
            ),
            getDocs(query(goalsRef, where('ownerUid', '==', uid), limit(50))).catch((e) =>
              handleFirestoreError(e, OperationType.LIST, `students/${uid}/goals`)
            ),
            getDocs(query(projectsRef, where('ownerUid', '==', uid), limit(50))).catch((e) =>
              handleFirestoreError(e, OperationType.LIST, `students/${uid}/projects`)
            ),
          ]);

          if (cancelled) return;

          const notes: SavedNote[] = notesSnap.docs.map((d) => {
            const v = d.data();
            return {
              id: String(v.id ?? d.id),
              title: String(v.title ?? ''),
              subjectId: (v.subjectId ?? 'physics') as SubjectId,
              content: String(v.content ?? ''),
              updatedAt: String(v.updatedDate ?? ''),
            };
          });

          const goals: RevisionGoal[] = goalsSnap.docs.map((d) => {
            const v = d.data();
            return {
              id: String(v.id ?? d.id),
              title: String(v.title ?? ''),
              subjectId: (v.subjectId ?? 'mathematics') as SubjectId,
              targetDate: String(v.targetDate ?? ''),
              completed: Boolean(v.completed),
            };
          });

          const userProjects: InventionProject[] = projectsSnap.docs.map((d) => {
            const v = d.data();
            return {
              id: String(v.id ?? d.id),
              title: String(v.title ?? ''),
              category: v.category ?? 'Robotics & IoT',
              board: String(v.board ?? ''),
              problemStatement: String(v.problemStatement ?? ''),
              components: Array.isArray(v.components) ? v.components : [],
              logicSteps: Array.isArray(v.logicSteps) ? v.logicSteps : [],
              safetyNote: String(v.safetyNote ?? ''),
              isUserCreated: true,
            };
          });

          setStudentProfile({
            uid,
            displayName: String(data.displayName || currentUser.displayName || 'Student Explorer'),
            email: String(data.email || currentUser.email || ''),
            photoURL: currentUser.photoURL,
            classLevel: sanitizeClassLevel(String(data.classLevel ?? 'Class 9 ICSE')),
            schoolName: String(data.schoolName ?? ''),
          });

          setProgress({
            isDemoData: false,
            streakDays: Number(data.streakDays ?? 1),
            learningMinutes: Number(data.learningMinutes ?? 0),
            lastRoute: sanitizeRoute(String(data.lastRoute ?? 'dashboard')),
            lastSubjectId: (data.lastSubjectId || 'physics') as SubjectId,
            lastLabId: data.lastLabId ? String(data.lastLabId) : null,
            completedChapterIds: Array.isArray(data.completedChapterIds) ? data.completedChapterIds : [],
            visitedLabIds: Array.isArray(data.visitedLabIds) ? data.visitedLabIds : [],
            completedQuizIds: Array.isArray(data.completedQuizIds) ? data.completedQuizIds : [],
            bookmarkedChapterIds: Array.isArray(data.bookmarkedChapterIds) ? data.bookmarkedChapterIds : [],
            masteredFlashcardIds: Array.isArray(data.masteredFlashcardIds) ? data.masteredFlashcardIds : [],
            quizScores: Array.isArray(data.quizScores) ? data.quizScores : [],
            mistakes: Array.isArray(data.mistakes) ? data.mistakes : [],
            notes,
            goals,
            userProjects,
            dailyChallengeSolved: Boolean(data.dailyChallengeSolved),
          });

          setCloudLoadedUid(uid);
          setCloudSyncStatus('synced');
        } else {
          // First-time student login: bootstrap cloud profile (migrating local non-demo state if present)
          const seed = progressRef.current.isDemoData ? CLEAN_RESET_STATE : progressRef.current;
          const displayName = clampString(currentUser.displayName || 'Student Explorer', BLUEPRINT_LIMITS.DISPLAY_NAME_MAX, 'Student Explorer');
          const email = clampString(currentUser.email || '', BLUEPRINT_LIMITS.EMAIL_MAX, '');

          const newDoc = {
            uid,
            displayName,
            email,
            classLevel: 'Class 9 ICSE' as StudentClassLevel,
            schoolName: '',
            streakDays: Math.max(1, seed.streakDays),
            learningMinutes: Math.max(0, seed.learningMinutes),
            dailyChallengeSolved: Boolean(seed.dailyChallengeSolved),
            lastRoute: sanitizeRoute(seed.lastRoute === 'login' ? 'dashboard' : seed.lastRoute),
            lastSubjectId: clampString(seed.lastSubjectId, BLUEPRINT_LIMITS.SUBJECT_ID_MAX, 'physics'),
            lastLabId: seed.lastLabId ? clampString(seed.lastLabId, BLUEPRINT_LIMITS.LAB_ID_MAX, '') : '',
            completedChapterIds: clampStringArray(seed.completedChapterIds, BLUEPRINT_LIMITS.COMPLETED_CHAPTERS_MAX),
            visitedLabIds: clampStringArray(seed.visitedLabIds, BLUEPRINT_LIMITS.VISITED_LABS_MAX),
            completedQuizIds: clampStringArray(seed.completedQuizIds, BLUEPRINT_LIMITS.COMPLETED_QUIZZES_MAX),
            bookmarkedChapterIds: clampStringArray(seed.bookmarkedChapterIds, BLUEPRINT_LIMITS.BOOKMARKS_MAX),
            masteredFlashcardIds: clampStringArray(seed.masteredFlashcardIds, BLUEPRINT_LIMITS.FLASHCARDS_MAX),
            quizScores: sanitizeQuizScores(seed.quizScores),
            mistakes: sanitizeMistakes(seed.mistakes),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };

          await setDoc(studentRef, newDoc).catch((e) =>
            handleFirestoreError(e, OperationType.CREATE, studentPath)
          );

          if (cancelled) return;

          setStudentProfile({
            uid,
            displayName,
            email,
            photoURL: currentUser.photoURL,
            classLevel: 'Class 9 ICSE',
            schoolName: '',
          });

          setProgress({
            ...seed,
            isDemoData: false,
            notes: [],
            goals: [],
            userProjects: [],
          });
          setCloudLoadedUid(uid);
          setCloudSyncStatus('synced');
        }
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : 'Unable to sync with student database.';
        setCloudError(msg);
        setCloudSyncStatus('error');
      }
    }

    void hydrateFromCloud();

    return () => {
      cancelled = true;
    };
  }, [user, authReady]);

  // Debounced cloud sync helper for main student progress fields (>= 1200ms to respect write quotas)
  const scheduleProgressSync = useCallback(
    (nextState: StudentProgressState) => {
      if (!user || cloudLoadedUid !== user.uid) return;
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
      setCloudSyncStatus('saving');
      const uid = user.uid;
      saveTimerRef.current = window.setTimeout(async () => {
        const studentPath = `students/${uid}`;
        try {
          await updateDoc(doc(db, 'students', uid), {
            streakDays: Math.max(0, Math.min(3650, Math.round(nextState.streakDays))),
            learningMinutes: Math.max(0, Math.min(1000000, Math.round(nextState.learningMinutes))),
            dailyChallengeSolved: Boolean(nextState.dailyChallengeSolved),
            lastRoute: sanitizeRoute(nextState.lastRoute === 'login' ? 'dashboard' : nextState.lastRoute),
            lastSubjectId: clampString(nextState.lastSubjectId, BLUEPRINT_LIMITS.SUBJECT_ID_MAX, 'physics'),
            lastLabId: nextState.lastLabId ? clampString(nextState.lastLabId, BLUEPRINT_LIMITS.LAB_ID_MAX, '') : '',
            completedChapterIds: clampStringArray(nextState.completedChapterIds, BLUEPRINT_LIMITS.COMPLETED_CHAPTERS_MAX),
            visitedLabIds: clampStringArray(nextState.visitedLabIds, BLUEPRINT_LIMITS.VISITED_LABS_MAX),
            completedQuizIds: clampStringArray(nextState.completedQuizIds, BLUEPRINT_LIMITS.COMPLETED_QUIZZES_MAX),
            bookmarkedChapterIds: clampStringArray(nextState.bookmarkedChapterIds, BLUEPRINT_LIMITS.BOOKMARKS_MAX),
            masteredFlashcardIds: clampStringArray(nextState.masteredFlashcardIds, BLUEPRINT_LIMITS.FLASHCARDS_MAX),
            quizScores: sanitizeQuizScores(nextState.quizScores),
            mistakes: sanitizeMistakes(nextState.mistakes),
            updatedAt: serverTimestamp(),
          });
          setCloudSyncStatus('synced');
          setCloudError(null);
        } catch (err) {
          setCloudSyncStatus('error');
          setCloudError(err instanceof Error ? err.message : 'Failed to save progress to cloud.');
          try {
            handleFirestoreError(err, OperationType.UPDATE, studentPath);
          } catch {
            // logged cleanly
          }
        }
      }, 1200);
    },
    [user, cloudLoadedUid]
  );

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  const mutateProgress = useCallback(
    (updater: (prev: StudentProgressState) => StudentProgressState) => {
      setProgress((prev) => {
        const next = updater(prev);
        scheduleProgressSync(next);
        return next;
      });
    },
    [scheduleProgressSync]
  );

  const updateStudentProfile = useCallback(
    async (updates: { displayName: string; classLevel: StudentClassLevel; schoolName: string }) => {
      if (!user || cloudLoadedUid !== user.uid) return;
      const uid = user.uid;
      const cleanName = clampString(updates.displayName, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX, 'Student Explorer');
      const cleanLevel = sanitizeClassLevel(updates.classLevel);
      const cleanSchool = clampString(updates.schoolName, BLUEPRINT_LIMITS.SCHOOL_NAME_MAX, '');

      setCloudSyncStatus('saving');
      try {
        await updateDoc(doc(db, 'students', uid), {
          displayName: cleanName,
          classLevel: cleanLevel,
          schoolName: cleanSchool,
          updatedAt: serverTimestamp(),
        });
        setStudentProfile((prev) =>
          prev ? { ...prev, displayName: cleanName, classLevel: cleanLevel, schoolName: cleanSchool } : prev
        );
        setCloudSyncStatus('synced');
        setCloudError(null);
      } catch (err) {
        setCloudSyncStatus('error');
        handleFirestoreError(err, OperationType.UPDATE, `students/${uid}`);
      }
    },
    [user, cloudLoadedUid]
  );

  const updateResumePoint = useCallback(
    (lastRoute: AppRoute, lastSubjectId?: SubjectId, lastLabId?: string | null) => {
      if (lastRoute === 'login') return;
      setProgress((prev) => {
        const nextRoute = lastRoute;
        const nextSubj = lastSubjectId ?? prev.lastSubjectId;
        const nextLab = lastLabId !== undefined ? lastLabId : prev.lastLabId;
        if (prev.lastRoute === nextRoute && prev.lastSubjectId === nextSubj && prev.lastLabId === nextLab) {
          return prev;
        }
        const next: StudentProgressState = {
          ...prev,
          lastRoute: nextRoute,
          lastSubjectId: nextSubj,
          lastLabId: nextLab,
        };
        scheduleProgressSync(next);
        return next;
      });
    },
    [scheduleProgressSync]
  );

  const toggleChapterComplete = useCallback(
    (chapterId: string) => {
      mutateProgress((prev) => {
        const exists = prev.completedChapterIds.includes(chapterId);
        return {
          ...prev,
          isDemoData: false,
          learningMinutes: prev.learningMinutes + (exists ? 0 : 12),
          completedChapterIds: exists
            ? prev.completedChapterIds.filter((id) => id !== chapterId)
            : [...prev.completedChapterIds, chapterId],
        };
      });
    },
    [mutateProgress]
  );

  const toggleBookmark = useCallback(
    (chapterId: string) => {
      mutateProgress((prev) => {
        const exists = prev.bookmarkedChapterIds.includes(chapterId);
        return {
          ...prev,
          bookmarkedChapterIds: exists
            ? prev.bookmarkedChapterIds.filter((id) => id !== chapterId)
            : [...prev.bookmarkedChapterIds, chapterId],
        };
      });
    },
    [mutateProgress]
  );

  const toggleFlashcardMastered = useCallback(
    (cardId: string) => {
      mutateProgress((prev) => {
        const exists = prev.masteredFlashcardIds.includes(cardId);
        return {
          ...prev,
          isDemoData: false,
          learningMinutes: prev.learningMinutes + (exists ? 0 : 1),
          masteredFlashcardIds: exists
            ? prev.masteredFlashcardIds.filter((id) => id !== cardId)
            : [...prev.masteredFlashcardIds, cardId],
        };
      });
    },
    [mutateProgress]
  );

  const addStudyMinutes = useCallback(
    (minutes: number) => {
      if (minutes <= 0) return;
      mutateProgress((prev) => ({
        ...prev,
        isDemoData: false,
        learningMinutes: prev.learningMinutes + Math.round(minutes),
      }));
    },
    [mutateProgress]
  );

  const recordLabVisit = useCallback(
    (labId: string) => {
      mutateProgress((prev) => {
        const alreadyVisited = prev.visitedLabIds.includes(labId);
        const reordered = [labId, ...prev.visitedLabIds.filter((id) => id !== labId)];
        return {
          ...prev,
          lastRoute: 'labs',
          lastLabId: labId,
          learningMinutes: prev.learningMinutes + (alreadyVisited ? 0 : 5),
          visitedLabIds: reordered,
        };
      });
    },
    [mutateProgress]
  );

  const recordQuizAttempt = useCallback(
    (subjectLabel: string, score: number, total: number, solvedIds: string[], newMistakes: MistakeRecord[]) => {
      mutateProgress((prev) => {
        const mergedSolved = Array.from(new Set([...prev.completedQuizIds, ...solvedIds]));
        const existingMistakeIds = new Set(prev.mistakes.map((m) => m.questionId));
        const filteredNew = newMistakes.filter((m) => !existingMistakeIds.has(m.questionId));
        return {
          ...prev,
          isDemoData: false,
          learningMinutes: prev.learningMinutes + Math.max(3, total * 2),
          completedQuizIds: mergedSolved,
          quizScores: [
            { date: new Date().toISOString().slice(0, 10), subject: subjectLabel, score, total },
            ...prev.quizScores,
          ].slice(0, BLUEPRINT_LIMITS.QUIZ_SCORES_MAX),
          mistakes: [...filteredNew, ...prev.mistakes].slice(0, BLUEPRINT_LIMITS.MISTAKES_MAX),
        };
      });
    },
    [mutateProgress]
  );

  const removeMistake = useCallback(
    (questionId: string) => {
      mutateProgress((prev) => ({
        ...prev,
        mistakes: prev.mistakes.filter((m) => m.questionId !== questionId),
      }));
    },
    [mutateProgress]
  );

  const addNote = useCallback(
    (title: string, subjectId: SubjectId, content: string) => {
      const note: SavedNote = {
        id: `note-${Date.now()}`,
        title: clampString(title, BLUEPRINT_LIMITS.NOTE_TITLE_MAX, 'Untitled Note'),
        subjectId,
        content: clampString(content, BLUEPRINT_LIMITS.NOTE_CONTENT_MAX, '-'),
        updatedAt: new Date().toISOString().slice(0, 10),
      };
      setProgress((prev) => ({ ...prev, isDemoData: false, notes: [note, ...prev.notes] }));

      if (user && cloudLoadedUid === user.uid) {
        const payload = sanitizeNotePayload(user.uid, note);
        const path = `students/${user.uid}/notes/${payload.id}`;
        setCloudSyncStatus('saving');
        void setDoc(doc(db, 'students', user.uid, 'notes', payload.id), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
          .then(() => setCloudSyncStatus('synced'))
          .catch((err) => {
            setCloudSyncStatus('error');
            handleFirestoreError(err, OperationType.CREATE, path);
          });
      }
    },
    [user, cloudLoadedUid]
  );

  const deleteNote = useCallback(
    (id: string) => {
      setProgress((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }));
      if (user && cloudLoadedUid === user.uid) {
        const path = `students/${user.uid}/notes/${id}`;
        setCloudSyncStatus('saving');
        void deleteDoc(doc(db, 'students', user.uid, 'notes', id))
          .then(() => setCloudSyncStatus('synced'))
          .catch((err) => {
            setCloudSyncStatus('error');
            handleFirestoreError(err, OperationType.DELETE, path);
          });
      }
    },
    [user, cloudLoadedUid]
  );

  const addGoal = useCallback(
    (title: string, subjectId: SubjectId, targetDate: string) => {
      const goal: RevisionGoal = {
        id: `goal-${Date.now()}`,
        title: clampString(title, BLUEPRINT_LIMITS.GOAL_TITLE_MAX, 'Study Goal'),
        subjectId,
        targetDate: clampString(targetDate, BLUEPRINT_LIMITS.DATE_MAX, new Date().toISOString().slice(0, 10)),
        completed: false,
      };
      setProgress((prev) => ({ ...prev, isDemoData: false, goals: [goal, ...prev.goals] }));

      if (user && cloudLoadedUid === user.uid) {
        const payload = sanitizeGoalPayload(user.uid, goal);
        const path = `students/${user.uid}/goals/${payload.id}`;
        setCloudSyncStatus('saving');
        void setDoc(doc(db, 'students', user.uid, 'goals', payload.id), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
          .then(() => setCloudSyncStatus('synced'))
          .catch((err) => {
            setCloudSyncStatus('error');
            handleFirestoreError(err, OperationType.CREATE, path);
          });
      }
    },
    [user, cloudLoadedUid]
  );

  const toggleGoal = useCallback(
    (id: string) => {
      let nextCompleted = false;
      setProgress((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => {
          if (g.id === id) {
            nextCompleted = !g.completed;
            return { ...g, completed: nextCompleted };
          }
          return g;
        }),
      }));

      if (user && cloudLoadedUid === user.uid) {
        const path = `students/${user.uid}/goals/${id}`;
        setCloudSyncStatus('saving');
        void updateDoc(doc(db, 'students', user.uid, 'goals', id), {
          completed: nextCompleted,
          updatedAt: serverTimestamp(),
        })
          .then(() => setCloudSyncStatus('synced'))
          .catch((err) => {
            setCloudSyncStatus('error');
            handleFirestoreError(err, OperationType.UPDATE, path);
          });
      }
    },
    [user, cloudLoadedUid]
  );

  const deleteGoal = useCallback(
    (id: string) => {
      setProgress((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== id) }));
      if (user && cloudLoadedUid === user.uid) {
        const path = `students/${user.uid}/goals/${id}`;
        setCloudSyncStatus('saving');
        void deleteDoc(doc(db, 'students', user.uid, 'goals', id))
          .then(() => setCloudSyncStatus('synced'))
          .catch((err) => {
            setCloudSyncStatus('error');
            handleFirestoreError(err, OperationType.DELETE, path);
          });
      }
    },
    [user, cloudLoadedUid]
  );

  const addProject = useCallback(
    (project: Omit<InventionProject, 'id' | 'isUserCreated'>) => {
      const created: InventionProject = {
        ...project,
        id: `proj-${Date.now()}`,
        isUserCreated: true,
      };
      setProgress((prev) => ({
        ...prev,
        isDemoData: false,
        userProjects: [created, ...prev.userProjects],
      }));

      if (user && cloudLoadedUid === user.uid) {
        const payload = sanitizeProjectPayload(user.uid, created);
        const path = `students/${user.uid}/projects/${payload.id}`;
        setCloudSyncStatus('saving');
        void setDoc(doc(db, 'students', user.uid, 'projects', payload.id), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
          .then(() => setCloudSyncStatus('synced'))
          .catch((err) => {
            setCloudSyncStatus('error');
            handleFirestoreError(err, OperationType.CREATE, path);
          });
      }
    },
    [user, cloudLoadedUid]
  );

  const solveDailyChallenge = useCallback(() => {
    mutateProgress((prev) => ({
      ...prev,
      isDemoData: false,
      dailyChallengeSolved: true,
      learningMinutes: prev.learningMinutes + 5,
    }));
  }, [mutateProgress]);

  const resetProgress = useCallback(
    (restoreDemo: boolean = false) => {
      const next = restoreDemo && !user ? DEMO_INITIAL_STATE : CLEAN_RESET_STATE;
      const oldNotes = progressRef.current.notes;
      const oldGoals = progressRef.current.goals;
      const oldProjects = progressRef.current.userProjects;

      setProgress(next);
      if (user && cloudLoadedUid === user.uid) {
        scheduleProgressSync(next);
        // Clean up subcollections
        void Promise.all([
          ...oldNotes.map((n) => deleteDoc(doc(db, 'students', user.uid, 'notes', n.id)).catch(() => undefined)),
          ...oldGoals.map((g) => deleteDoc(doc(db, 'students', user.uid, 'goals', g.id)).catch(() => undefined)),
          ...oldProjects.map((p) => deleteDoc(doc(db, 'students', user.uid, 'projects', p.id)).catch(() => undefined)),
        ]);
      }
    },
    [user, cloudLoadedUid, scheduleProgressSync]
  );

  return {
    progress,
    studentProfile,
    cloudSyncStatus,
    cloudError,
    updateStudentProfile,
    updateResumePoint,
    toggleChapterComplete,
    toggleBookmark,
    toggleFlashcardMastered,
    addStudyMinutes,
    recordLabVisit,
    recordQuizAttempt,
    removeMistake,
    addNote,
    deleteNote,
    addGoal,
    toggleGoal,
    deleteGoal,
    addProject,
    solveDailyChallenge,
    resetProgress,
  };
}
