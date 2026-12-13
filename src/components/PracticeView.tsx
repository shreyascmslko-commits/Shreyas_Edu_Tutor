import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Clock, RotateCcw, Trash2, XCircle } from 'lucide-react';
import { SUBJECTS_DATA } from '../data/curriculumData';
import { ICSE_FLASHCARDS } from '../data/flashcardsData';
import { QUESTION_BANK } from '../data/practiceAndDiscoveryData';
import { FlashcardsDeck } from './FlashcardsDeck';
import {
  DifficultyLevel,
  MistakeRecord,
  QuestionFormat,
  StudentProgressState,
  SubjectId,
} from '../types/conceptverse';

interface PracticeViewProps {
  initialSubjectFilter: SubjectId | 'all';
  progress: StudentProgressState;
  onRecordQuizAttempt: (
    subjectLabel: string,
    score: number,
    total: number,
    solvedIds: string[],
    newMistakes: MistakeRecord[]
  ) => void;
  onRemoveMistake: (questionId: string) => void;
  onToggleFlashcardMastered: (cardId: string) => void;
}

export function PracticeView({
  initialSubjectFilter,
  progress,
  onRecordQuizAttempt,
  onRemoveMistake,
  onToggleFlashcardMastered,
}: PracticeViewProps) {
  const [tab, setTab] = useState<'practice' | 'flashcards' | 'mock' | 'mistakes'>('practice');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(initialSubjectFilter);
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | DifficultyLevel>('All');
  const [formatFilter, setFormatFilter] = useState<'All' | QuestionFormat>('All');

  // Interactive Practice state
  const [answers, setAnswers] = useState<Record<string, number>>({});

  // Mock Test state
  const [mockRunning, setMockRunning] = useState(false);
  const [mockSubmitted, setMockSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [mockAnswers, setMockAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    setSubjectFilter(initialSubjectFilter);
  }, [initialSubjectFilter]);

  useEffect(() => {
    if (!mockRunning || mockSubmitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setMockRunning(false);
          setMockSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mockRunning, mockSubmitted]);

  const filteredQuestions = useMemo(() => {
    return QUESTION_BANK.filter((q) => {
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (difficultyFilter !== 'All' && q.difficulty !== difficultyFilter) return false;
      if (formatFilter !== 'All' && q.format !== formatFilter) return false;
      return true;
    });
  }, [subjectFilter, difficultyFilter, formatFilter]);

  const mockSet = useMemo(() => QUESTION_BANK.slice(0, 10), []);

  const handlePracticeSelect = (questionId: string, optionIdx: number) => {
    if (answers[questionId] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    const q = QUESTION_BANK.find((item) => item.id === questionId);
    if (!q) return;

    const isRight = optionIdx === q.correctIndex;
    const mistake: MistakeRecord[] = isRight
      ? []
      : [
          {
            questionId: q.id,
            prompt: q.prompt,
            subjectId: q.subjectId,
            topic: q.topic,
            chosenAnswer: q.options[optionIdx],
            correctAnswer: q.options[q.correctIndex],
            explanation: q.explanation,
            recordedAt: new Date().toISOString().slice(0, 10),
          },
        ];
    const subjName = SUBJECTS_DATA.find((s) => s.id === q.subjectId)?.shortName ?? q.subjectId;
    onRecordQuizAttempt(subjName, isRight ? 1 : 0, 1, isRight ? [q.id] : [], mistake);
  };

  const finishMockTest = () => {
    setMockRunning(false);
    setMockSubmitted(true);
    let score = 0;
    const solved: string[] = [];
    const newMistakes: MistakeRecord[] = [];
    mockSet.forEach((q) => {
      const picked = mockAnswers[q.id];
      if (picked === q.correctIndex) {
        score++;
        solved.push(q.id);
      } else {
        newMistakes.push({
          questionId: q.id,
          prompt: q.prompt,
          subjectId: q.subjectId,
          topic: q.topic,
          chosenAnswer: picked !== undefined ? q.options[picked] : 'Not attempted',
          correctAnswer: q.options[q.correctIndex],
          explanation: q.explanation,
          recordedAt: new Date().toISOString().slice(0, 10),
        });
      }
    });
    onRecordQuizAttempt('ICSE Mock Test', score, mockSet.length, solved, newMistakes);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Practice, 3D Flashcards, Timed Mock Assessment & Mistake Notebook
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white">
            Test Conceptual Mastery
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Original ICSE-aligned practice questions across MCQ, Assertion-Reason, Numericals, Case-Based, HOTS, and interactive 3D Formula Flashcards.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 self-start">
          {([
            ['practice', 'Topic Practice'],
            ['flashcards', `3D Flashcards (${ICSE_FLASHCARDS.length})`],
            ['mock', 'Timed Mock Test'],
            ['mistakes', `Mistake Notebook (${progress.mistakes.length})`],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                tab === id
                  ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 3D FLASHCARDS TAB */}
      <AnimatePresence mode="wait">
        {tab === 'flashcards' && (
          <motion.div
            key="flashcards-tab"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <FlashcardsDeck
              masteredIds={progress.masteredFlashcardIds}
              onToggleMastered={onToggleFlashcardMastered}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOPIC PRACTICE TAB */}
      {tab === 'practice' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by subject"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value as SubjectId | 'all')}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322]"
            >
              <option value="all">All Subjects ({QUESTION_BANK.length})</option>
              {SUBJECTS_DATA.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>

            <select
              aria-label="Filter by difficulty"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as 'All' | DifficultyLevel)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322]"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Challenging">Challenging</option>
            </select>

            <select
              aria-label="Filter by format"
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value as 'All' | QuestionFormat)}
              className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322]"
            >
              <option value="All">All Formats</option>
              <option value="MCQ">MCQ</option>
              <option value="Assertion-Reason">Assertion-Reason</option>
              <option value="Numerical">Numerical</option>
              <option value="Fill-in-the-Blank">Fill-in-the-Blank</option>
              <option value="Case-Based">Case-Based</option>
              <option value="HOTS">HOTS</option>
            </select>

            {Object.keys(answers).length > 0 && (
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Attempts
              </button>
            )}
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] text-sm text-slate-500">
              No questions match this exact filter combination. Try widening Subject or Format.
            </div>
          ) : (
            <div className="space-y-5">
              {filteredQuestions.map((q, idx) => {
                const chosen = answers[q.id];
                const answered = chosen !== undefined;
                const isRight = chosen === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span>
                        Q{idx + 1} · {q.level} · {q.topic} · {q.format} · {q.difficulty}
                      </span>
                      {answered && (
                        <span className={`font-semibold ${isRight ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                          {isRight ? 'Correct' : 'Added to Mistake Notebook'}
                        </span>
                      )}
                    </div>

                    {q.contextPassage && (
                      <div className="p-3.5 rounded-lg bg-slate-100 dark:bg-slate-900 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                        {q.contextPassage}
                      </div>
                    )}

                    <p className="text-sm sm:text-base font-medium text-slate-950 dark:text-white whitespace-pre-line">
                      {q.prompt}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt, oIdx) => {
                        let style = 'border-slate-200 dark:border-slate-800 hover:border-sky-500/60 text-slate-700 dark:text-slate-200';
                        if (answered) {
                          if (oIdx === q.correctIndex) {
                            style = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 font-medium';
                          } else if (oIdx === chosen) {
                            style = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
                          } else {
                            style = 'border-slate-200 dark:border-slate-800 opacity-55';
                          }
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={answered}
                            onClick={() => handlePracticeSelect(q.id, oIdx)}
                            className={`text-left p-3.5 rounded-lg border text-xs sm:text-sm transition-colors ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {answered && (
                      <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/70 space-y-1.5 text-xs sm:text-sm">
                        <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                          {isRight ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}
                          Why the correct answer works
                        </p>
                        <p className="text-slate-700 dark:text-slate-300">{q.explanation}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Why other options are incorrect: {q.whyOthersWrong}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TIMED MOCK TEST TAB */}
      {tab === 'mock' && (
        <div className="space-y-6">
          <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                Multi-Subject ICSE Mock Assessment (10 Questions · 10 Minutes)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Answers are graded upon submission and incorrect items automatically log into your Mistake Notebook.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-base font-semibold text-sky-600 dark:text-sky-400">
                <Clock className="w-4 h-4" /> {formatTimer(secondsLeft)}
              </span>
              {!mockRunning && !mockSubmitted && (
                <button
                  type="button"
                  onClick={() => {
                    setMockAnswers({});
                    setSecondsLeft(600);
                    setMockRunning(true);
                  }}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white"
                >
                  Start Mock Test
                </button>
              )}
              {mockRunning && (
                <button
                  type="button"
                  onClick={finishMockTest}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  Submit Test
                </button>
              )}
              {mockSubmitted && (
                <button
                  type="button"
                  onClick={() => {
                    setMockSubmitted(false);
                    setMockRunning(false);
                    setMockAnswers({});
                    setSecondsLeft(600);
                  }}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700"
                >
                  Retake Test
                </button>
              )}
            </div>
          </div>

          {mockSubmitted && (
            <div className="p-6 rounded-xl border border-emerald-500/40 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-2">
              <p className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                Final Score: {mockSet.filter((q) => mockAnswers[q.id] === q.correctIndex).length} / {mockSet.length}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Review each item below with full explanations. Missed questions have been saved to your Mistake Notebook.
              </p>
            </div>
          )}

          {(mockRunning || mockSubmitted) && (
            <div className="space-y-4">
              {mockSet.map((q, idx) => (
                <div key={q.id} className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-3">
                  <p className="text-xs text-slate-500">Question {idx + 1} · {q.topic} · {q.format}</p>
                  <p className="text-sm font-medium text-slate-950 dark:text-white whitespace-pre-line">{q.prompt}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const selected = mockAnswers[q.id] === oIdx;
                      let cls = selected
                        ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-100'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300';
                      if (mockSubmitted) {
                        if (oIdx === q.correctIndex) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 font-semibold';
                        else if (selected) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={mockSubmitted}
                          onClick={() => setMockAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          className={`text-left p-3 rounded-lg border text-xs ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {mockSubmitted && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 pt-1">{q.explanation}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MISTAKE NOTEBOOK TAB */}
      {tab === 'mistakes' && (
        <div className="space-y-4">
          {progress.mistakes.length === 0 ? (
            <div className="p-10 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322]">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Your Mistake Notebook is clean! Any missed quiz or mock-test questions appear here automatically for targeted revision.
              </p>
            </div>
          ) : (
            progress.mistakes.map((m) => (
              <div key={m.questionId} className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">{m.topic} · Logged {m.recordedAt}</p>
                    <p className="text-sm sm:text-base font-medium text-slate-950 dark:text-white mt-1 whitespace-pre-line">{m.prompt}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveMistake(m.questionId)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-emerald-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Mastered
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200">
                    Your Answer: {m.chosenAnswer}
                  </div>
                  <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200">
                    Correct Answer: {m.correctAnswer}
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">{m.explanation}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
