export type SubjectId =
  | 'mathematics'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'english_language'
  | 'english_literature'
  | 'robotics_ai';

export type SyllabusLevel = 'Class 9 ICSE' | 'Class 10 ICSE' | 'Enrichment';

export interface FormulaItem {
  name: string;
  expression: string;
  units: string;
  conditions: string;
}

export interface WorkedExample {
  problem: string;
  steps: string[];
  finalAnswer: string;
}

export interface ChapterModule {
  id: string;
  title: string;
  level: SyllabusLevel;
  summary: string;
  subtopics: string[];
  notes: string[];
  keyTerms: Array<{ term: string; definition: string }>;
  formulas: FormulaItem[];
  workedExample: WorkedExample;
  commonMistake: string;
  realLifeApplication: string;
  diagramConcept: {
    title: string;
    nodes: string[];
    caption: string;
  };
  linkedLabId?: string;
}

export interface SubjectData {
  id: SubjectId;
  name: string;
  shortName: string;
  tagline: string;
  accentHex: string;
  overview: string;
  syllabusNote: string;
  chapters: ChapterModule[];
}

export type QuestionFormat =
  | 'MCQ'
  | 'Assertion-Reason'
  | 'Numerical'
  | 'Fill-in-the-Blank'
  | 'Case-Based'
  | 'HOTS';

export type DifficultyLevel = 'Easy' | 'Intermediate' | 'Challenging';

export interface QuizQuestion {
  id: string;
  subjectId: SubjectId;
  level: SyllabusLevel;
  topic: string;
  format: QuestionFormat;
  difficulty: DifficultyLevel;
  prompt: string;
  contextPassage?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  whyOthersWrong: string;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  subjectId: SubjectId;
  level: SyllabusLevel;
  definition: string;
  formulaOrSymbol?: string;
}

export interface ConceptNode {
  id: string;
  label: string;
  subjectId: SubjectId;
  x: number;
  y: number;
  summary: string;
  linkedLabId?: string;
}

export interface ConceptEdge {
  from: string;
  to: string;
  relationship: string;
}

export interface WhyItem {
  id: string;
  question: string;
  subjectId: SubjectId;
  shortAnswer: string;
  scienceBreakdown: string;
  linkedLabId?: string;
}

export interface LearningPathway {
  id: string;
  title: string;
  targetClass: string;
  durationLabel: string;
  summary: string;
  steps: Array<{
    title: string;
    kind: 'Concept' | 'Virtual Lab' | 'Practice' | 'Challenge';
    subjectId: SubjectId;
    labId?: string;
    checkpoint: string;
  }>;
}

export interface SavedNote {
  id: string;
  title: string;
  subjectId: SubjectId;
  content: string;
  updatedAt: string;
}

export interface RevisionGoal {
  id: string;
  title: string;
  subjectId: SubjectId;
  targetDate: string;
  completed: boolean;
}

export interface MistakeRecord {
  questionId: string;
  prompt: string;
  subjectId: SubjectId;
  topic: string;
  chosenAnswer: string;
  correctAnswer: string;
  explanation: string;
  recordedAt: string;
}

export interface InventionProject {
  id: string;
  title: string;
  category: 'Robotics & IoT' | 'Physics Apparatus' | 'Math Visualizer' | 'Eco-Science';
  board: string;
  problemStatement: string;
  components: string[];
  logicSteps: string[];
  safetyNote: string;
  isUserCreated?: boolean;
}

export type StudentClassLevel = 'Class 9 ICSE' | 'Class 10 ICSE' | 'Other Board';

export interface StudentAccountProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string | null;
  classLevel: StudentClassLevel;
  schoolName: string;
}

export interface FlashcardItem {
  id: string;
  subjectId: SubjectId;
  level: SyllabusLevel;
  topic: string;
  frontPrompt: string;
  backAnswer: string;
  formula?: string;
  memoryTip: string;
}

export interface StudentProgressState {
  isDemoData: boolean;
  streakDays: number;
  learningMinutes: number;
  lastRoute: AppRoute;
  lastSubjectId: SubjectId;
  lastLabId: string | null;
  completedChapterIds: string[];
  visitedLabIds: string[];
  completedQuizIds: string[];
  bookmarkedChapterIds: string[];
  masteredFlashcardIds: string[];
  quizScores: Array<{ date: string; subject: string; score: number; total: number }>;
  mistakes: MistakeRecord[];
  notes: SavedNote[];
  goals: RevisionGoal[];
  userProjects: InventionProject[];
  dailyChallengeSolved: boolean;
}

export type AppRoute =
  | 'landing'
  | 'dashboard'
  | 'subjects'
  | 'labs'
  | 'practice'
  | 'discovery'
  | 'studio'
  | 'login';
