import {
  AppRoute,
  InventionProject,
  MistakeRecord,
  RevisionGoal,
  SavedNote,
  StudentClassLevel,
  SubjectId,
} from '../types/conceptverse';

// Verbatim constraints synchronized with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_LIMITS = {
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  DISPLAY_NAME_MAX: 80,
  EMAIL_MAX: 160,
  CLASS_LEVEL_MAX: 32,
  SCHOOL_NAME_MAX: 120,
  ROUTE_MAX: 32,
  SUBJECT_ID_MAX: 40,
  LAB_ID_MAX: 64,
  NOTE_TITLE_MAX: 120,
  NOTE_CONTENT_MAX: 2000,
  GOAL_TITLE_MAX: 160,
  PROJECT_TITLE_MAX: 140,
  PROJECT_BOARD_MAX: 80,
  PROJECT_PROBLEM_MAX: 1000,
  PROJECT_SAFETY_MAX: 400,
  DATE_MAX: 32,
  COMPLETED_CHAPTERS_MAX: 100,
  VISITED_LABS_MAX: 60,
  COMPLETED_QUIZZES_MAX: 200,
  BOOKMARKS_MAX: 100,
  FLASHCARDS_MAX: 100,
  QUIZ_SCORES_MAX: 25,
  MISTAKES_MAX: 30,
  PROJECT_LIST_MAX: 20,
} as const;

export const ALLOWED_CLASS_LEVELS: StudentClassLevel[] = [
  'Class 9 ICSE',
  'Class 10 ICSE',
  'Other Board',
];

export const ALLOWED_ROUTES: AppRoute[] = [
  'landing',
  'dashboard',
  'subjects',
  'labs',
  'practice',
  'discovery',
  'studio',
  'login',
];

export const ALLOWED_PROJECT_CATEGORIES: InventionProject['category'][] = [
  'Robotics & IoT',
  'Physics Apparatus',
  'Math Visualizer',
  'Eco-Science',
];

export function isValidFirestoreId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= BLUEPRINT_LIMITS.ID_MAX &&
    BLUEPRINT_LIMITS.ID_PATTERN.test(id)
  );
}

export function sanitizeId(raw: string, fallbackPrefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, BLUEPRINT_LIMITS.ID_MAX);
  return cleaned.length > 0 ? cleaned : `${fallbackPrefix}-${Date.now()}`;
}

export function clampString(value: string, maxLen: number, fallback = ''): string {
  const trimmed = (value ?? '').trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

export function clampStringArray(values: string[], maxItems: number): string[] {
  const deduped = Array.from(
    new Set(
      values
        .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        .map((v) => v.trim().slice(0, BLUEPRINT_LIMITS.ID_MAX))
    )
  );
  return deduped.slice(0, maxItems);
}

export function sanitizeClassLevel(val: string): StudentClassLevel {
  return ALLOWED_CLASS_LEVELS.includes(val as StudentClassLevel)
    ? (val as StudentClassLevel)
    : 'Class 9 ICSE';
}

export function sanitizeRoute(val: string): AppRoute {
  return ALLOWED_ROUTES.includes(val as AppRoute) ? (val as AppRoute) : 'dashboard';
}

export function sanitizeMistakes(mistakes: MistakeRecord[]): MistakeRecord[] {
  return mistakes.slice(0, BLUEPRINT_LIMITS.MISTAKES_MAX).map((m) => ({
    questionId: clampString(m.questionId, 64, 'q-unknown'),
    prompt: clampString(m.prompt, 400, 'Question'),
    subjectId: clampString(m.subjectId, 40, 'physics') as SubjectId,
    topic: clampString(m.topic, 80, 'General'),
    chosenAnswer: clampString(m.chosenAnswer, 200, ''),
    correctAnswer: clampString(m.correctAnswer, 200, ''),
    explanation: clampString(m.explanation, 500, ''),
    recordedAt: clampString(m.recordedAt, 32, new Date().toISOString().slice(0, 10)),
  }));
}

export function sanitizeQuizScores(
  scores: Array<{ date: string; subject: string; score: number; total: number }>
): Array<{ date: string; subject: string; score: number; total: number }> {
  return scores.slice(0, BLUEPRINT_LIMITS.QUIZ_SCORES_MAX).map((s) => ({
    date: clampString(s.date, 32, new Date().toISOString().slice(0, 10)),
    subject: clampString(s.subject, 60, 'Mixed'),
    score: Math.max(0, Math.min(200, Math.round(Number(s.score) || 0))),
    total: Math.max(1, Math.min(200, Math.round(Number(s.total) || 1))),
  }));
}

export function sanitizeNotePayload(uid: string, note: SavedNote) {
  return {
    id: sanitizeId(note.id, 'note'),
    ownerUid: uid,
    title: clampString(note.title, BLUEPRINT_LIMITS.NOTE_TITLE_MAX, 'Untitled Note'),
    subjectId: clampString(note.subjectId, BLUEPRINT_LIMITS.SUBJECT_ID_MAX, 'physics'),
    content: clampString(note.content, BLUEPRINT_LIMITS.NOTE_CONTENT_MAX, '-'),
    updatedDate: clampString(note.updatedAt, BLUEPRINT_LIMITS.DATE_MAX, new Date().toISOString().slice(0, 10)),
  };
}

export function sanitizeGoalPayload(uid: string, goal: RevisionGoal) {
  return {
    id: sanitizeId(goal.id, 'goal'),
    ownerUid: uid,
    title: clampString(goal.title, BLUEPRINT_LIMITS.GOAL_TITLE_MAX, 'Study Goal'),
    subjectId: clampString(goal.subjectId, BLUEPRINT_LIMITS.SUBJECT_ID_MAX, 'mathematics'),
    targetDate: clampString(goal.targetDate, BLUEPRINT_LIMITS.DATE_MAX, new Date().toISOString().slice(0, 10)),
    completed: Boolean(goal.completed),
  };
}

export function sanitizeProjectPayload(uid: string, project: InventionProject) {
  const category = ALLOWED_PROJECT_CATEGORIES.includes(project.category)
    ? project.category
    : 'Robotics & IoT';
  return {
    id: sanitizeId(project.id, 'proj'),
    ownerUid: uid,
    title: clampString(project.title, BLUEPRINT_LIMITS.PROJECT_TITLE_MAX, 'Student Project'),
    category,
    board: clampString(project.board, BLUEPRINT_LIMITS.PROJECT_BOARD_MAX, 'Arduino / ESP32'),
    problemStatement: clampString(project.problemStatement, BLUEPRINT_LIMITS.PROJECT_PROBLEM_MAX, 'Prototype blueprint'),
    components: clampStringArray(project.components, BLUEPRINT_LIMITS.PROJECT_LIST_MAX),
    logicSteps: clampStringArray(project.logicSteps, BLUEPRINT_LIMITS.PROJECT_LIST_MAX),
    safetyNote: clampString(project.safetyNote, BLUEPRINT_LIMITS.PROJECT_SAFETY_MAX, 'Follow standard lab safety.'),
  };
}
