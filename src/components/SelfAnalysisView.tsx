import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Brain,
  Check,
  CheckCircle2,
  Compass,
  Loader2,
  MessageSquareText,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { SUBJECTS_DATA } from '../data/curriculumData';
import { ICSE_FLASHCARDS } from '../data/flashcardsData';
import {
  AppRoute,
  StudentAccountProfile,
  StudentProgressState,
  SubjectId,
} from '../types/conceptverse';
import { computeSelfAnalysis } from '../utils/smartEngine';
import { AnimatedMasteryRing } from './AnimatedMasteryRing';

interface SelfAnalysisViewProps {
  progress: StudentProgressState;
  studentProfile: StudentAccountProfile | null;
  onNavigate: (route: AppRoute) => void;
  onOpenSubject: (subjectId: SubjectId) => void;
  onAddGoal: (title: string, subjectId: SubjectId, targetDate: string) => void;
  onAskTutor: (prompt: string, subjectId?: SubjectId) => void;
}

interface AiSelfAnalysisPayload {
  readinessHeadline: string;
  strengths: string[];
  priorityGaps: string[];
  mistakeInsight: string;
  fiveDayPlan: Array<{
    day: string;
    title: string;
    subjectId: string;
    action: string;
    minutes: number;
  }>;
  motivationalTip: string;
}

const VALID_SUBJECT_IDS = new Set<string>(SUBJECTS_DATA.map((s) => s.id));

function SubjectRadarSVG({
  metrics,
  onSelectSubject,
}: {
  metrics: Array<{ subjectId: SubjectId; shortName: string; compositeScore: number; accentHex: string }>;
  onSelectSubject: (id: SubjectId) => void;
}) {
  const cx = 170;
  const cy = 152;
  const maxR = 102;
  const count = metrics.length;

  const getPoint = (index: number, ratio: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const dataPoints = metrics.map((m, i) => getPoint(i, Math.max(0.14, m.compositeScore / 100)));
  const polygonStr = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg viewBox="0 0 340 305" className="w-full max-w-[340px] mx-auto overflow-visible" aria-label="7-Subject Mastery Radar Chart">
      {/* Concentric web rings */}
      {[0.25, 0.5, 0.75, 1].map((ring) => {
        const ringPts = metrics
          .map((_, i) => {
            const p = getPoint(i, ring);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(' ');
        return (
          <polygon
            key={ring}
            points={ringPts}
            fill="none"
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth={ring === 1 ? 1.2 : 0.9}
          />
        );
      })}

      {/* Spokes */}
      {metrics.map((m, i) => {
        const outer = getPoint(i, 1);
        return (
          <line
            key={`spoke-${m.subjectId}`}
            x1={cx}
            y1={cy}
            x2={outer.x}
            y2={outer.y}
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth="1"
          />
        );
      })}

      {/* Mastery Polygon */}
      <motion.polygon
        points={polygonStr}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: `${cx}px ${cy}px` }}
        fill="rgba(14, 165, 233, 0.22)"
        stroke="#0ea5e9"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Interactive Vertices & Subject Labels */}
      {metrics.map((m, i) => {
        const pt = dataPoints[i];
        const labelPt = getPoint(i, 1.24);
        return (
          <g
            key={m.subjectId}
            onClick={() => onSelectSubject(m.subjectId)}
            className="cursor-pointer group"
          >
            <circle
              cx={pt.x}
              cy={pt.y}
              r="4.5"
              fill={m.accentHex}
              className="stroke-white dark:stroke-[#0D1322]"
              strokeWidth="1.8"
            />
            <text
              x={labelPt.x}
              y={labelPt.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-slate-700 dark:fill-slate-300 group-hover:fill-sky-500 text-[10.5px] font-semibold"
            >
              {m.shortName}
            </text>
            <text
              x={labelPt.x}
              y={labelPt.y + 12}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-slate-400 dark:fill-slate-500 font-mono text-[9.5px]"
            >
              {m.compositeScore}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function SelfAnalysisView({
  progress,
  studentProfile,
  onNavigate,
  onOpenSubject,
  onAddGoal,
  onAskTutor,
}: SelfAnalysisViewProps) {
  const [aiReport, setAiReport] = useState<AiSelfAnalysisPayload | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [addedDays, setAddedDays] = useState<Record<string, boolean>>({});

  const analysis = useMemo(
    () => computeSelfAnalysis(progress, SUBJECTS_DATA, 31, ICSE_FLASHCARDS.length),
    [progress]
  );

  const totalChapters = SUBJECTS_DATA.reduce((sum, s) => sum + s.chapters.length, 0);

  const handleGenerateAiCoach = async () => {
    if (aiLoading) return;
    setAiLoading(true);
    setAiError(null);

    try {
      const res = await fetch('/api/self-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          classLevel: studentProfile?.classLevel || 'Class 9 ICSE',
          readinessScore: analysis.readinessScore,
          completedChapters: progress.completedChapterIds.length,
          totalChapters,
          visitedLabs: progress.visitedLabIds.length,
          masteredFlashcards: progress.masteredFlashcardIds.length,
          streakDays: progress.streakDays,
          learningMinutes: progress.learningMinutes,
          subjectBreakdown: analysis.subjectMetrics.map((m) => ({
            subject: m.name,
            chapterPct: m.chapterPct,
            quizAvgPct: m.quizAvgPct,
            mistakes: m.mistakesCount,
          })),
          recentQuizScores: progress.quizScores.slice(0, 6),
          mistakeTopics: analysis.mistakeClusters.map((c) => `${c.topic} (${c.count}x)`),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to generate AI Self-Analysis.');
      }
      setAiReport(data as AiSelfAnalysisPayload);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI Self-Analysis service.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddPlanDayToGoals = (dayKey: string, title: string, subjectIdRaw: string, dayOffset: number) => {
    const validSubj: SubjectId = VALID_SUBJECT_IDS.has(subjectIdRaw)
      ? (subjectIdRaw as SubjectId)
      : analysis.weakestSubject.subjectId;
    const due = new Date();
    due.setDate(due.getDate() + dayOffset + 1);
    onAddGoal(title, validSubj, due.toISOString().slice(0, 10));
    setAddedDays((prev) => ({ ...prev, [dayKey]: true }));
  };

  return (
    <div className="space-y-8">
      {/* Top Readiness Banner + 4 Transparent Weighted Pillars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] flex flex-col justify-between gap-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
              <Brain className="w-3.5 h-3.5" />
              ICSE Self-Analysis Index
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
              {analysis.readinessTier}
            </h2>
          </div>

          <AnimatedMasteryRing
            percent={analysis.readinessScore}
            label="Overall Exam Readiness"
            sublabel="35% Chapters · 25% Labs · 20% Quizzes · 20% Flashcards"
            accentHex="#0ea5e9"
          />

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
            <div>
              <p className="text-slate-500 dark:text-slate-400">Strongest Subject</p>
              <p className="font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 truncate">
                {analysis.strongestSubject.name} ({analysis.strongestSubject.compositeScore}%)
              </p>
            </div>
            <div>
              <p className="text-slate-500 dark:text-slate-400">Priority Focus</p>
              <p className="font-semibold text-amber-600 dark:text-amber-400 mt-0.5 truncate">
                {analysis.weakestSubject.name} ({analysis.weakestSubject.compositeScore}%)
              </p>
            </div>
          </div>
        </div>

        {/* 7-Subject Radar + Next Best Action */}
        <div className="lg:col-span-7 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7">
            <div className="mb-2">
              <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                7-Subject Mastery Radar
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any subject point to jump straight into its ICSE chapters
              </p>
            </div>
            <SubjectRadarSVG metrics={analysis.subjectMetrics} onSelectSubject={onOpenSubject} />
          </div>

          <div className="md:col-span-5 space-y-4">
            <div className="p-4 rounded-xl border border-sky-500/35 bg-sky-50/70 dark:bg-sky-950/30 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                Highest-Impact Next Move
              </p>
              <p className="font-display text-base font-bold text-slate-950 dark:text-white">
                {analysis.nextBestAction.title}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {analysis.nextBestAction.detail}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (analysis.nextBestAction.actionType === 'subject') {
                    onOpenSubject(analysis.nextBestAction.targetSubjectId);
                  } else {
                    onNavigate(analysis.nextBestAction.actionType);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Take Action <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500">Quiz Accuracy</p>
                <p className="font-mono tabular-nums text-xl font-bold text-slate-950 dark:text-white mt-0.5">
                  {analysis.totalQuizQuestions > 0 ? `${analysis.quizAccuracyPct}%` : '—'}
                </p>
                <p className="text-[10px] text-slate-400">
                  {analysis.totalQuizCorrect}/{analysis.totalQuizQuestions} correct
                </p>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <p className="text-[11px] text-slate-500">Active Blind Spots</p>
                <p className="font-mono tabular-nums text-xl font-bold text-slate-950 dark:text-white mt-0.5">
                  {progress.mistakes.length}
                </p>
                <p className="text-[10px] text-slate-400">
                  across {analysis.mistakeClusters.length} topics
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mistake Pattern Diagnostics & Subject Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Mistake Pattern Diagnostics
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              Open Practice Lab
            </button>
          </div>

          {analysis.mistakeClusters.length === 0 ? (
            <div className="p-5 rounded-xl border border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-1.5">
              <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Zero Unresolved Mistakes
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Take a timed ICSE Practice quiz to test your accuracy under exam conditions and uncover subtle gaps.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {analysis.mistakeClusters.slice(0, 4).map((cluster) => (
                <div
                  key={`${cluster.subjectId}-${cluster.topic}`}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                      {cluster.topic}
                    </p>
                    <span className="font-mono text-xs font-semibold text-rose-600 dark:text-rose-400">
                      {cluster.count} mistake{cluster.count > 1 ? 's' : ''}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {cluster.sampleExplanation}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onAskTutor(
                          `I made a mistake in ${cluster.topic}: "${cluster.samplePrompt}". Explain the concept clearly step-by-step and give me 1 quick practice check so I never repeat this error.`,
                          cluster.subjectId
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      <MessageSquareText className="w-3.5 h-3.5" />
                      Clear This Mistake With Gemini Tutor
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Per-Subject Performance Matrix */}
        <div className="lg:col-span-6 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4">
          <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-sky-500" />
            Subject-by-Subject Diagnostic Breakdown
          </h3>
          <div className="space-y-3">
            {analysis.subjectMetrics.map((m) => (
              <div
                key={m.subjectId}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-sky-500/40 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <button
                      type="button"
                      onClick={() => onOpenSubject(m.subjectId)}
                      className="font-semibold text-slate-900 dark:text-white hover:text-sky-600 dark:hover:text-sky-400 truncate cursor-pointer"
                    >
                      {m.name}
                    </button>
                    <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400 shrink-0 ml-2">
                      {m.chaptersDone}/{m.chaptersTotal} ch · {m.quizAvgPct !== null ? `${m.quizAvgPct}% quiz` : 'No quiz yet'}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(4, m.compositeScore)}%`, backgroundColor: m.accentHex }}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onAskTutor(
                      `Give me a quick 3-question diagnostic check for ICSE ${m.name} to help me improve from ${m.chapterPct}% completion.`,
                      m.subjectId
                    )
                  }
                  title={`Ask Gemini Tutor about ${m.name}`}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-sky-600 dark:hover:text-sky-400 hover:border-sky-500/50 shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Gemini AI Personalized Study Coach & 5-Day ICSE Roadmap */}
      <div className="p-6 sm:p-7 rounded-2xl border border-indigo-500/35 bg-gradient-to-br from-indigo-50/80 via-white to-sky-50/70 dark:from-[#101833] dark:via-[#0D1322] dark:to-[#0C1B33] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Gemini AI Personalized Study Coach
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
              Generate Your Custom 5-Day ICSE Revision Blueprint
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Analyzes your real chapter completion, lab visits, quiz accuracy, and active mistakes to craft a targeted plan you can save straight to your Revision Goals.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleGenerateAiCoach()}
            disabled={aiLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-semibold shrink-0 transition-colors cursor-pointer"
          >
            {aiLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing Your Progress...
              </>
            ) : (
              <>
                <Target className="w-4 h-4" />
                {aiReport ? 'Refresh AI Analysis' : 'Run Gemini Self-Analysis'}
              </>
            )}
          </button>
        </div>

        {aiError && (
          <div className="p-4 rounded-xl border border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{aiError}</span>
          </div>
        )}

        {aiReport && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 pt-2"
          >
            <div className="p-4 rounded-xl bg-white/85 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <p className="font-display text-lg font-bold text-slate-950 dark:text-white">
                {aiReport.readinessHeadline}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                {aiReport.mistakeInsight}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-white/80 dark:bg-slate-950/50 border border-emerald-500/30 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Your Key Strengths
                </p>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  {aiReport.strengths?.map((s, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-white/80 dark:bg-slate-950/50 border border-amber-500/30 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  Priority Focus Gaps
                </p>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  {aiReport.priorityGaps?.map((g, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Target className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Actionable 5-Day Study Plan */}
            {aiReport.fiveDayPlan?.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Your Personalized 5-Day Action Roadmap
                </p>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  {aiReport.fiveDayPlan.slice(0, 5).map((item, idx) => {
                    const key = `${item.day}-${idx}`;
                    const added = Boolean(addedDays[key]);
                    return (
                      <div
                        key={key}
                        className="p-3.5 rounded-xl bg-white/90 dark:bg-[#0B1120] border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] font-mono text-sky-600 dark:text-sky-400">
                            <span>{item.day}</span>
                            <span>{item.minutes}m</span>
                          </div>
                          <p className="text-xs font-bold text-slate-950 dark:text-white leading-snug">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                            {item.action}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={added}
                          onClick={() => handleAddPlanDayToGoals(key, `${item.day}: ${item.title}`, item.subjectId, idx)}
                          className={`w-full inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                            added
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 text-white'
                          }`}
                        >
                          {added ? (
                            <>
                              <Check className="w-3 h-3" /> Added to Goals
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3" /> Add to Goals
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {aiReport.motivationalTip && (
              <p className="text-xs text-indigo-700 dark:text-indigo-300 font-medium">
                Mentor Note: {aiReport.motivationalTip}
              </p>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
