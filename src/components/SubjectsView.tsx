import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  FlaskConical,
  Printer,
  Search,
} from 'lucide-react';
import { SUBJECTS_DATA } from '../data/curriculumData';
import { QUESTION_BANK } from '../data/practiceAndDiscoveryData';
import { StudentProgressState, SubjectId, SyllabusLevel } from '../types/conceptverse';

interface SubjectsViewProps {
  selectedSubjectId: SubjectId;
  onSelectSubject: (subjectId: SubjectId) => void;
  progress: StudentProgressState;
  onToggleChapterComplete: (chapterId: string) => void;
  onToggleBookmark: (chapterId: string) => void;
  onOpenLab: (labId: string) => void;
  onOpenPractice: (subjectId: SubjectId) => void;
}

type SubjectTab = 'notes' | 'formulas' | 'diagrams' | 'examples' | 'practice' | 'revision';

export function SubjectsView({
  selectedSubjectId,
  onSelectSubject,
  progress,
  onToggleChapterComplete,
  onToggleBookmark,
  onOpenLab,
  onOpenPractice,
}: SubjectsViewProps) {
  const [activeTab, setActiveTab] = useState<SubjectTab>('notes');
  const [levelFilter, setLevelFilter] = useState<'All' | SyllabusLevel>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(null);

  const subject = useMemo(
    () => SUBJECTS_DATA.find((s) => s.id === selectedSubjectId) ?? SUBJECTS_DATA[0],
    [selectedSubjectId]
  );

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subject.chapters.filter((ch) => {
      if (levelFilter !== 'All' && ch.level !== levelFilter) return false;
      if (!q) return true;
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.summary.toLowerCase().includes(q) ||
        ch.notes.some((n) => n.toLowerCase().includes(q)) ||
        ch.keyTerms.some((t) => t.term.toLowerCase().includes(q) || t.definition.toLowerCase().includes(q))
      );
    });
  }, [subject, levelFilter, searchQuery]);

  const subjectQuestions = useMemo(
    () => QUESTION_BANK.filter((q) => q.subjectId === subject.id),
    [subject.id]
  );

  const tabs: Array<{ id: SubjectTab; label: string }> = [
    { id: 'notes', label: 'Notes & Key Terms' },
    { id: 'formulas', label: 'Formulas & Rules' },
    { id: 'diagrams', label: 'Flowcharts & Diagrams' },
    { id: 'examples', label: 'Worked Examples' },
    { id: 'practice', label: 'Practice Preview' },
    { id: 'revision', label: 'Printable Revision' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Subject Selector Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
              ICSE Classes 9 & 10 Curriculum Universe
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white mt-1">
              {subject.name}
            </h1>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${subject.shortName} notes or terms...`}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Interactive Subject Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {SUBJECTS_DATA.map((s) => {
            const active = s.id === subject.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  onSelectSubject(s.id);
                  setExpandedChapterId(null);
                }}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-500/60'
                }`}
              >
                {s.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subject Overview Banner */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-2">
        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">{subject.overview}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{subject.syllabusNote}</p>
      </div>

      {/* Tabs + Class Level Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                activeTab === tab.id
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 self-start">
          {(['All', 'Class 9 ICSE', 'Class 10 ICSE', 'Enrichment'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                levelFilter === lvl
                  ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {lvl === 'All' ? 'All Levels' : lvl.replace(' ICSE', '')}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {filteredChapters.length === 0 ? (
        <div className="p-10 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322]">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No modules match your current level or search filter. Try selecting "All Levels".
          </p>
        </div>
      ) : (
        <>
          {activeTab === 'notes' && (
            <div className="space-y-6">
              {filteredChapters.map((chapter) => {
                const isDone = progress.completedChapterIds.includes(chapter.id);
                const isBookmarked = progress.bookmarkedChapterIds.includes(chapter.id);
                const isExpanded = expandedChapterId === null || expandedChapterId === chapter.id;

                return (
                  <article
                    key={chapter.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-6 sm:p-7 space-y-5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {chapter.level} · {chapter.subtopics.join(' · ')}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedChapterId(expandedChapterId === chapter.id ? null : chapter.id)
                          }
                          className="text-left font-display text-2xl font-semibold text-slate-950 dark:text-white hover:text-sky-600 dark:hover:text-sky-400"
                        >
                          {chapter.title}
                        </button>
                        <p className="text-sm text-slate-600 dark:text-slate-400">{chapter.summary}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(chapter.id)}
                          aria-label="Bookmark chapter"
                          className={`p-2 rounded-lg border transition-colors ${
                            isBookmarked
                              ? 'border-amber-500/60 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400'
                              : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleChapterComplete(chapter.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                            isDone
                              ? 'border-emerald-500/50 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                              : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          {isDone ? 'Completed' : 'Mark Complete'}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="space-y-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                        <div className="space-y-2.5">
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Core Conceptual Notes</h3>
                          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5 leading-relaxed">
                            {chapter.notes.map((point) => (
                              <li key={point}>{point}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/70 space-y-1.5">
                            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">Common Exam Mistake to Avoid</p>
                            <p className="text-sm text-slate-700 dark:text-slate-300">{chapter.commonMistake}</p>
                          </div>
                          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/70 space-y-1.5">
                            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Real-Life Application</p>
                            <p className="text-sm text-slate-700 dark:text-slate-300">{chapter.realLifeApplication}</p>
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Key Terms</h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {chapter.keyTerms.map((kt) => (
                              <div key={kt.term} className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800">
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">{kt.term}</p>
                                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{kt.definition}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {chapter.linkedLabId && (
                          <div className="pt-2">
                            <button
                              type="button"
                              onClick={() => onOpenLab(chapter.linkedLabId!)}
                              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition-colors"
                            >
                              <FlaskConical className="w-4 h-4" />
                              Experiment in Linked Virtual Lab
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {activeTab === 'formulas' && (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-3.5 px-5 font-semibold">Chapter & Formula</th>
                    <th className="py-3.5 px-5 font-semibold">Expression / Rule</th>
                    <th className="py-3.5 px-5 font-semibold">SI Units / Scope</th>
                    <th className="py-3.5 px-5 font-semibold">Valid Conditions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredChapters.flatMap((ch) =>
                    ch.formulas.map((f) => (
                      <tr key={`${ch.id}-${f.name}`}>
                        <td className="py-4 px-5">
                          <p className="font-medium text-slate-900 dark:text-white">{f.name}</p>
                          <p className="text-xs text-slate-500">{ch.title} · {ch.level}</p>
                        </td>
                        <td className="py-4 px-5 font-mono text-sky-700 dark:text-sky-300 font-medium">{f.expression}</td>
                        <td className="py-4 px-5 text-slate-600 dark:text-slate-300">{f.units}</td>
                        <td className="py-4 px-5 text-xs text-slate-500 dark:text-slate-400">{f.conditions}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'diagrams' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredChapters.map((ch) => (
                <div
                  key={ch.id}
                  className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4"
                >
                  <div>
                    <p className="text-xs text-slate-500">{ch.level}</p>
                    <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                      {ch.diagramConcept.title}
                    </h3>
                  </div>
                  <div className="flex flex-col gap-2">
                    {ch.diagramConcept.nodes.map((node, idx) => (
                      <React.Fragment key={node}>
                        <div className="px-4 py-2.5 rounded-lg border border-sky-500/30 bg-sky-50/50 dark:bg-sky-950/20 text-sm font-medium text-slate-900 dark:text-slate-100">
                          {idx + 1}. {node}
                        </div>
                        {idx < ch.diagramConcept.nodes.length - 1 && (
                          <div className="text-center text-xs text-slate-400" aria-hidden="true">↓</div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{ch.diagramConcept.caption}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'examples' && (
            <div className="space-y-6">
              {filteredChapters.map((ch) => (
                <div
                  key={ch.id}
                  className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4"
                >
                  <p className="text-xs text-slate-500">{ch.title} · {ch.level}</p>
                  <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                    {ch.workedExample.problem}
                  </h3>
                  <ol className="space-y-2 list-decimal pl-5 text-sm text-slate-700 dark:text-slate-300">
                    {ch.workedExample.steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <div className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
                    Verified Result: {ch.workedExample.finalAnswer}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'practice' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Showing {subjectQuestions.length} verified practice questions for {subject.name}.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenPractice(subject.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white"
                >
                  Launch Full Interactive Quiz & Mock Test <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {subjectQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-2"
                  >
                    <p className="text-xs text-slate-500">
                      {q.format} · {q.difficulty} · {q.topic}
                    </p>
                    <p className="text-sm font-medium text-slate-900 dark:text-white whitespace-pre-line">
                      {q.prompt}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'revision' && (
            <div className="p-6 sm:p-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
                    {subject.name} — Quick Revision Sheet
                  </h2>
                  <p className="text-xs text-slate-500">ConceptVerse ICSE Classes 9–10 Summary · Print or Save as PDF</p>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500"
                >
                  <Printer className="w-4 h-4" /> Print / Save PDF
                </button>
              </div>

              <div className="space-y-6">
                {filteredChapters.map((ch) => (
                  <div key={ch.id} className="space-y-2">
                    <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                      {ch.title} ({ch.level})
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{ch.notes[0]}</p>
                    <div className="flex flex-wrap gap-4 text-xs font-mono text-sky-700 dark:text-sky-300">
                      {ch.formulas.map((f) => (
                        <span key={f.name}>
                          {f.name}: {f.expression}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
