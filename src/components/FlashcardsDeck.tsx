import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
} from 'lucide-react';
import { ICSE_FLASHCARDS } from '../data/flashcardsData';
import { SubjectId } from '../types/conceptverse';

interface FlashcardsDeckProps {
  masteredIds: string[];
  onToggleMastered: (cardId: string) => void;
}

const SUBJECT_FILTERS: Array<{ id: SubjectId | 'all'; label: string }> = [
  { id: 'all', label: 'All Subjects' },
  { id: 'physics', label: 'Physics' },
  { id: 'chemistry', label: 'Chemistry' },
  { id: 'mathematics', label: 'Mathematics' },
  { id: 'biology', label: 'Biology' },
  { id: 'english_language', label: 'English' },
  { id: 'robotics_ai', label: 'Robotics & CS' },
];

export function FlashcardsDeck({ masteredIds, onToggleMastered }: FlashcardsDeckProps) {
  const [filter, setFilter] = useState<SubjectId | 'all'>('all');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const cards = useMemo(() => {
    const base = filter === 'all' ? [...ICSE_FLASHCARDS] : ICSE_FLASHCARDS.filter((c) => c.subjectId === filter);
    if (shuffleSeed === 0) return base;
    // Deterministic Fisher-Yates shuffle based on shuffleSeed
    let s = shuffleSeed;
    for (let i = base.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) % 4294967296;
      const j = s % (i + 1);
      [base[i], base[j]] = [base[j], base[i]];
    }
    return base;
  }, [filter, shuffleSeed]);

  const safeIndex = Math.min(index, Math.max(0, cards.length - 1));
  const current = cards[safeIndex];
  const isMastered = current ? masteredIds.includes(current.id) : false;

  const masteredInView = cards.filter((c) => masteredIds.includes(c.id)).length;
  const pct = cards.length > 0 ? Math.round((masteredInView / cards.length) * 100) : 0;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        setFlipped(false);
        setIndex((i) => (i + 1) % Math.max(1, cards.length));
      } else if (e.key === 'ArrowLeft') {
        setFlipped(false);
        setIndex((i) => (i - 1 + cards.length) % Math.max(1, cards.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cards.length]);

  if (!current) return null;

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {SUBJECT_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFilter(f.id);
                setIndex(0);
                setFlipped(false);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                filter === f.id
                  ? 'bg-white dark:bg-sky-600 text-slate-950 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
            Mastered: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{masteredInView}/{cards.length}</span> ({pct}%)
          </div>
          <button
            type="button"
            onClick={() => {
              setShuffleSeed((s) => s + 17);
              setIndex(0);
              setFlipped(false);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 hover:border-sky-500 text-slate-700 dark:text-slate-200 transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Shuffle
          </button>
        </div>
      </div>

      {/* Mastery progress line */}
      <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <motion.div
          className="h-full bg-emerald-500 rounded-full"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      {/* 3D Flip Stage */}
      <div className="max-w-3xl mx-auto">
        <div className="relative" style={{ perspective: '1200px' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.22 }}
            >
              <motion.button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative w-full min-h-[300px] sm:min-h-[320px] text-left rounded-2xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500"
              >
                {/* Front Face */}
                <div
                  style={{ backfaceVisibility: 'hidden' }}
                  className="absolute inset-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-7 sm:p-9 flex flex-col justify-between shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {current.level} · {current.topic}
                    </span>
                    <span className="font-mono tabular-nums">
                      Card {safeIndex + 1} / {cards.length}
                    </span>
                  </div>

                  <div className="my-auto py-6 space-y-3">
                    <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">Recall Question</p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white leading-snug">
                      {current.frontPrompt}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-200/80 dark:border-slate-800">
                    <span className="inline-flex items-center gap-1.5 font-medium text-sky-600 dark:text-sky-400">
                      <RotateCw className="w-3.5 h-3.5" />
                      Click card or press Space to reveal answer
                    </span>
                    {isMastered && (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mastered
                      </span>
                    )}
                  </div>
                </div>

                {/* Back Face */}
                <div
                  style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                  className="absolute inset-0 rounded-2xl border border-sky-500/50 bg-sky-50/90 dark:bg-[#0B172B] p-7 sm:p-9 flex flex-col justify-between shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs text-sky-700 dark:text-sky-300">
                    <span>Verified ICSE Answer · {current.topic}</span>
                    <span className="font-mono tabular-nums">
                      Card {safeIndex + 1} / {cards.length}
                    </span>
                  </div>

                  <div className="my-auto py-4 space-y-4">
                    <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
                      {current.backAnswer}
                    </p>
                    {current.formula && (
                      <div className="px-4 py-2.5 rounded-lg bg-white/90 dark:bg-slate-950/90 border border-sky-200 dark:border-sky-900 font-mono text-xs sm:text-sm text-sky-800 dark:text-sky-300">
                        {current.formula}
                      </div>
                    )}
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">Memory Key:</span>{' '}
                      {current.memoryTip}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-sky-200/70 dark:border-slate-800">
                    <span className="inline-flex items-center gap-1.5">
                      <RotateCw className="w-3.5 h-3.5" /> Click to flip back
                    </span>
                    <span>Use ← / → keys for next card</span>
                  </div>
                </div>
              </motion.button>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation & Mastery Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setIndex((i) => (i - 1 + cards.length) % cards.length);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <button
              type="button"
              onClick={() => {
                setFlipped(false);
                setIndex((i) => (i + 1) % cards.length);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onToggleMastered(current.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              isMastered
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {isMastered ? 'Mastered (Click to Unmark)' : 'Mark as Mastered'}
          </button>
        </div>
      </div>
    </div>
  );
}
