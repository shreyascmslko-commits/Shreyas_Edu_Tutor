import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  Copy,
  FlaskConical,
  Layers,
  Loader2,
  MessageSquareText,
  Search,
  Sigma,
  Sparkles,
  X,
} from 'lucide-react';
import { SUBJECTS_DATA } from '../data/curriculumData';
import { ICSE_FLASHCARDS } from '../data/flashcardsData';
import { GLOSSARY_ENTRIES, QUESTION_BANK } from '../data/practiceAndDiscoveryData';
import { AppRoute, SubjectId } from '../types/conceptverse';
import { evaluateQuickMath, scoreFuzzyMatch } from '../utils/smartEngine';
import { LAB_CATALOG } from './LabsHub';

interface QuickSearchPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: AppRoute) => void;
  onOpenSubject: (subjectId: SubjectId) => void;
  onOpenLab: (labId: string) => void;
  onAskTutor: (prompt: string, subjectId?: SubjectId) => void;
}

type SearchCategory = 'All' | 'Labs' | 'Chapters' | 'Formulas' | 'Glossary' | 'Flashcards';

interface SearchHit {
  id: string;
  category: Exclude<SearchCategory, 'All'>;
  kindLabel: string;
  title: string;
  subtitle: string;
  formula?: string;
  score: number;
  onSelect: () => void;
}

interface SmartAiResult {
  directAnswer: string;
  keyFormula: string;
  recommendedSubjectId: string;
  recommendedLabId: string;
  studyTip: string;
  followUpQuestions: string[];
}

const CATEGORIES: SearchCategory[] = ['All', 'Labs', 'Chapters', 'Formulas', 'Glossary', 'Flashcards'];

const VALID_SUBJECT_IDS = new Set<string>(SUBJECTS_DATA.map((s) => s.id));
const VALID_LAB_IDS = new Set<string>(LAB_CATALOG.map((l) => l.id));

export function QuickSearchPalette({
  open,
  onClose,
  onNavigate,
  onOpenSubject,
  onOpenLab,
  onAskTutor,
}: QuickSearchPaletteProps) {
  const [queryText, setQueryText] = useState('');
  const [category, setCategory] = useState<SearchCategory>('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedMath, setCopiedMath] = useState(false);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<SmartAiResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQueryText('');
      setCategory('All');
      setActiveIndex(0);
      setAiResult(null);
      setAiError(null);
      setAiLoading(false);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const quickMath = useMemo(() => evaluateQuickMath(queryText), [queryText]);

  // Reset AI answer when the user modifies their search query
  useEffect(() => {
    setAiResult(null);
    setAiError(null);
    setActiveIndex(0);
  }, [queryText, category]);

  const results = useMemo<SearchHit[]>(() => {
    const q = queryText.trim();
    const hits: SearchHit[] = [];

    if (category === 'All' || category === 'Labs') {
      for (const lab of LAB_CATALOG) {
        const s = scoreFuzzyMatch(q, [lab.title, lab.discipline, lab.summary, lab.level]);
        if (s > 0) {
          hits.push({
            id: `lab-${lab.id}`,
            category: 'Labs',
            kindLabel: 'Virtual Lab',
            title: lab.title,
            subtitle: `${lab.discipline} · ${lab.level}`,
            score: s + 8,
            onSelect: () => {
              onOpenLab(lab.id);
              onClose();
            },
          });
        }
      }
    }

    if (category === 'All' || category === 'Chapters') {
      for (const subj of SUBJECTS_DATA) {
        const subjScore = scoreFuzzyMatch(q, [subj.name, subj.shortName, subj.tagline]);
        if (subjScore > 0) {
          hits.push({
            id: `subj-${subj.id}`,
            category: 'Chapters',
            kindLabel: 'Subject',
            title: subj.name,
            subtitle: `${subj.chapters.length} ICSE modules · ${subj.tagline}`,
            score: subjScore + 6,
            onSelect: () => {
              onOpenSubject(subj.id);
              onClose();
            },
          });
        }

        if (q) {
          for (const chap of subj.chapters) {
            const chapScore = scoreFuzzyMatch(q, [
              chap.title,
              subj.name,
              chap.summary,
              ...chap.subtopics,
            ]);
            if (chapScore > 0) {
              hits.push({
                id: `chap-${chap.id}`,
                category: 'Chapters',
                kindLabel: `${subj.shortName} Module`,
                title: chap.title,
                subtitle: `${chap.level} · ${chap.summary}`,
                score: chapScore + 4,
                onSelect: () => {
                  onOpenSubject(subj.id);
                  onClose();
                },
              });
            }
          }
        }
      }
    }

    if (category === 'All' || category === 'Formulas') {
      for (const subj of SUBJECTS_DATA) {
        for (const chap of subj.chapters) {
          for (const f of chap.formulas) {
            const fScore = scoreFuzzyMatch(q, [f.name, f.expression, f.units, f.conditions, chap.title, subj.name]);
            if (fScore > 0 && (q || category === 'Formulas')) {
              hits.push({
                id: `formula-${chap.id}-${f.name}`,
                category: 'Formulas',
                kindLabel: 'Formula',
                title: f.name,
                subtitle: `${subj.shortName} · Units: ${f.units}`,
                formula: f.expression,
                score: fScore + 5,
                onSelect: () => {
                  onOpenSubject(subj.id);
                  onClose();
                },
              });
            }
          }
        }
      }
    }

    if (category === 'All' || category === 'Glossary') {
      for (const g of GLOSSARY_ENTRIES) {
        const gScore = scoreFuzzyMatch(q, [g.term, g.definition, g.formulaOrSymbol || '']);
        if (gScore > 0 && (q || category === 'Glossary')) {
          hits.push({
            id: `gloss-${g.id}`,
            category: 'Glossary',
            kindLabel: 'Glossary',
            title: g.term,
            subtitle: g.definition,
            formula: g.formulaOrSymbol,
            score: gScore + 2,
            onSelect: () => {
              onNavigate('discovery');
              onClose();
            },
          });
        }
      }
    }

    if (category === 'All' || category === 'Flashcards') {
      for (const fc of ICSE_FLASHCARDS) {
        const fcScore = scoreFuzzyMatch(q, [fc.topic, fc.frontPrompt, fc.backAnswer, fc.formula || '']);
        if (fcScore > 0 && (q || category === 'Flashcards')) {
          hits.push({
            id: `fc-${fc.id}`,
            category: 'Flashcards',
            kindLabel: '3D Flashcard',
            title: fc.topic,
            subtitle: fc.frontPrompt,
            formula: fc.formula,
            score: fcScore + 2,
            onSelect: () => {
              onNavigate('practice');
              onClose();
            },
          });
        }
      }
    }

    // Also include Practice Quiz questions when typing a specific concept query
    if (q.length >= 3 && category === 'All') {
      for (const qq of QUESTION_BANK) {
        const qScore = scoreFuzzyMatch(q, [qq.topic, qq.prompt, qq.explanation]);
        if (qScore >= 28) {
          hits.push({
            id: `quiz-${qq.id}`,
            category: 'Flashcards',
            kindLabel: `Practice ${qq.format}`,
            title: `${qq.topic} (${qq.difficulty})`,
            subtitle: qq.prompt,
            score: qScore,
            onSelect: () => {
              onNavigate('practice');
              onClose();
            },
          });
        }
      }
    }

    hits.sort((a, b) => b.score - a.score);
    return hits.slice(0, 12);
  }, [queryText, category, onClose, onNavigate, onOpenLab, onOpenSubject]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
      } else if (e.key === 'Enter' && !e.shiftKey && results[activeIndex]) {
        e.preventDefault();
        results[activeIndex].onSelect();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, results, activeIndex]);

  const handleSmartAiSearch = async () => {
    const q = queryText.trim();
    if (!q || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    setAiResult(null);

    try {
      const res = await fetch('/api/smart-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          availableSubjects: SUBJECTS_DATA.map((s) => s.id),
          availableLabs: LAB_CATALOG.map((l) => `${l.id}:${l.title}`),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Smart AI Search failed.');
      }
      setAiResult(data as SmartAiResult);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to fetch Gemini Smart Answer.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleCopyMath = async () => {
    if (!quickMath) return;
    try {
      await navigator.clipboard.writeText(quickMath.formatted);
      setCopiedMath(true);
      window.setTimeout(() => setCopiedMath(false), 1500);
    } catch {
      // ignore
    }
  };

  const renderCategoryIcon = (cat: SearchHit['category']) => {
    switch (cat) {
      case 'Labs':
        return <FlaskConical className="w-4 h-4 text-sky-500 mt-0.5 shrink-0" />;
      case 'Chapters':
        return <BookOpen className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />;
      case 'Formulas':
        return <Sigma className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />;
      case 'Flashcards':
        return <Layers className="w-4 h-4 text-violet-500 mt-0.5 shrink-0" />;
      default:
        return <Sparkles className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />;
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-start justify-center pt-12 sm:pt-16 px-4"
        >
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1322] shadow-2xl overflow-hidden flex flex-col max-h-[84vh]"
          >
            {/* Search Input Bar */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <Search className="w-5 h-5 text-sky-500 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Smart Search labs, chapters, formulas, or type math like sin(30)*12..."
                className="flex-1 bg-transparent text-sm sm:text-base text-slate-950 dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
              {queryText.trim().length >= 2 && (
                <button
                  type="button"
                  onClick={() => void handleSmartAiSearch()}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white text-xs font-semibold shrink-0 transition-opacity disabled:opacity-60 cursor-pointer"
                >
                  {aiLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">Gemini Smart Answer</span>
                  <span className="sm:hidden">AI</span>
                </button>
              )}
              <button
                type="button"
                aria-label="Close search"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category Filter Strip */}
            <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 flex items-center gap-1.5 overflow-x-auto">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-slate-900 dark:bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto flex-1">
              {/* Instant Scientific Math Evaluator Banner */}
              {quickMath && (
                <div className="mx-4 mt-3 p-3.5 rounded-xl border border-emerald-500/35 bg-emerald-50/70 dark:bg-emerald-950/30 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Calculator className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                        Instant Smart Calculator · Degrees Mode
                      </p>
                      <p className="font-mono tabular-nums text-sm sm:text-base font-bold text-slate-950 dark:text-white truncate">
                        {quickMath.expression} = {quickMath.formatted}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyMath()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-500/40 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40 shrink-0 cursor-pointer"
                  >
                    {copiedMath ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedMath ? 'Copied' : 'Copy'}
                  </button>
                </div>
              )}

              {/* Gemini Smart Search Instant Answer Panel */}
              {aiError && (
                <div className="mx-4 mt-3 p-3.5 rounded-xl border border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{aiError}</span>
                </div>
              )}

              {aiResult && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mx-4 mt-3 p-4 rounded-xl border border-sky-500/40 bg-gradient-to-br from-sky-50/90 via-white to-indigo-50/70 dark:from-[#0C1D38] dark:via-[#0F172A] dark:to-[#131936] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Gemini Smart Answer
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const subj = VALID_SUBJECT_IDS.has(aiResult.recommendedSubjectId)
                          ? (aiResult.recommendedSubjectId as SubjectId)
                          : undefined;
                        onAskTutor(queryText.trim(), subj);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:underline cursor-pointer"
                    >
                      <MessageSquareText className="w-3.5 h-3.5" />
                      Deep-dive in Tutor
                    </button>
                  </div>

                  <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                    {aiResult.directAnswer}
                  </p>

                  {aiResult.keyFormula && (
                    <div className="px-3 py-2 rounded-lg bg-white/80 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 font-mono text-xs sm:text-sm text-sky-700 dark:text-sky-300">
                      {aiResult.keyFormula}
                    </div>
                  )}

                  {aiResult.studyTip && (
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      <strong className="text-slate-900 dark:text-white">ICSE Tip:</strong> {aiResult.studyTip}
                    </p>
                  )}

                  {/* Direct Navigation Jumps */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {aiResult.recommendedLabId && VALID_LAB_IDS.has(aiResult.recommendedLabId) && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenLab(aiResult.recommendedLabId);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer"
                      >
                        <FlaskConical className="w-3.5 h-3.5" />
                        Open Recommended Lab
                      </button>
                    )}
                    {aiResult.recommendedSubjectId && VALID_SUBJECT_IDS.has(aiResult.recommendedSubjectId) && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenSubject(aiResult.recommendedSubjectId as SubjectId);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Open Subject Module
                      </button>
                    )}
                  </div>

                  {/* Follow-Up Doubt Chips */}
                  {aiResult.followUpQuestions?.length > 0 && (
                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-1.5">
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Ask Gemini Tutor a follow-up:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {aiResult.followUpQuestions.slice(0, 3).map((fq) => (
                          <button
                            key={fq}
                            type="button"
                            onClick={() => {
                              const subj = VALID_SUBJECT_IDS.has(aiResult.recommendedSubjectId)
                                ? (aiResult.recommendedSubjectId as SubjectId)
                                : undefined;
                              onAskTutor(fq, subj);
                              onClose();
                            }}
                            className="text-left px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-sky-500 text-[11px] text-slate-700 dark:text-slate-200 cursor-pointer"
                          >
                            {fq}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Instant Local Fuzzy Results */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 mt-2">
                {results.length === 0 ? (
                  <div className="p-8 text-center space-y-3">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      No direct catalog match for &ldquo;{queryText}&rdquo;.
                    </p>
                    {queryText.trim().length >= 2 && (
                      <div className="flex flex-wrap items-center justify-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => void handleSmartAiSearch()}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Get Instant Gemini Smart Answer
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onAskTutor(queryText.trim());
                            onClose();
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <MessageSquareText className="w-3.5 h-3.5" />
                          Ask in Gemini Doubt Tutor
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  results.map((hit, idx) => (
                    <button
                      key={hit.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={hit.onSelect}
                      className={`w-full px-5 py-3 text-left flex items-center justify-between gap-4 transition-colors group cursor-pointer ${
                        idx === activeIndex
                          ? 'bg-sky-50/90 dark:bg-sky-950/40'
                          : 'hover:bg-sky-50/60 dark:hover:bg-sky-950/25'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        {renderCategoryIcon(hit.category)}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-950 dark:text-white truncate group-hover:text-sky-600 dark:group-hover:text-sky-400">
                            {hit.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {hit.kindLabel} · {hit.subtitle}
                          </p>
                          {hit.formula && (
                            <p className="mt-1 font-mono text-[11px] text-sky-700 dark:text-sky-300 truncate">
                              {hit.formula}
                            </p>
                          )}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-500 shrink-0" />
                    </button>
                  ))
                )}

                {/* Direct Ask Tutor Handoff Row when typing any question */}
                {queryText.trim().length >= 3 && (
                  <button
                    type="button"
                    onClick={() => {
                      onAskTutor(queryText.trim());
                      onClose();
                    }}
                    className="w-full px-5 py-3 text-left flex items-center justify-between gap-4 bg-indigo-50/50 dark:bg-indigo-950/25 hover:bg-indigo-100/60 dark:hover:bg-indigo-950/45 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <MessageSquareText className="w-4 h-4 text-indigo-500 shrink-0" />
                      <p className="text-xs sm:text-sm font-semibold text-indigo-700 dark:text-indigo-300 truncate">
                        Ask Gemini Doubt Tutor: &ldquo;{queryText.trim()}&rdquo;
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-indigo-500 shrink-0" />
                  </button>
                )}
              </div>
            </div>

            {/* Footer Shortcuts */}
            <div className="px-5 py-2.5 bg-slate-50 dark:bg-slate-950/70 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>↑↓ Navigate · Enter Open · Try math like sin(30)*10</span>
              <span>⌘K / ESC</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
