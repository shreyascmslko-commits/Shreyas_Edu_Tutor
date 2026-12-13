import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  Loader2,
  Plus,
  Search,
  Send,
  Sparkles,
} from 'lucide-react';
import { DEFAULT_INVENTION_PROJECTS } from '../data/practiceAndDiscoveryData';
import { InventionProject } from '../types/conceptverse';

interface StudioAndAIViewProps {
  userProjects: InventionProject[];
  onAddProject: (project: Omit<InventionProject, 'id' | 'isUserCreated'>) => void;
  onOpenDiscovery: () => void;
}

const TEACH_BACK_PROMPTS = [
  {
    title: 'Total Internal Reflection (Physics)',
    reference: 'Occurs when light travels from an optically denser medium to a rarer medium at an angle of incidence greater than the critical angle, causing 100% reflection back into the denser medium.',
  },
  {
    title: 'Electrolysis of Acidified Water (Chemistry)',
    reference: 'Passing DC through water with dilute H2SO4 discharges H+ at the negative cathode (Reduction) and OH- at the positive anode (Oxidation), producing Hydrogen and Oxygen gases in a 2:1 volume ratio.',
  },
  {
    title: 'Blackman’s Law of Limiting Factors (Biology)',
    reference: 'Photosynthesis rate is controlled by whichever essential factor (light intensity, CO2 concentration, or optimal enzyme temperature) is closest to its minimum value; temperatures above ~42°C denature enzymes.',
  },
  {
    title: 'Pulse Width Modulation on ESP32 (Robotics)',
    reference: 'PWM rapidly switches a digital output pin between HIGH and LOW; varying the duty cycle controls average power delivered to LEDs, fans, or motors.',
  },
];

interface DecisionAnswer {
  type: 'noul' | 'choice' | 'score';
  noul?: number;
  choice?: string;
  score?: number;
  confidence: number;
  probabilities?: Record<string, number>;
  legend?: Record<string, string>;
}

interface DocAnalysisResponse {
  mode: 'structured' | 'qa';
  fileName: string;
  mimeType: string;
  answer?: string;
  analysis?: {
    title?: string;
    detectedSubject?: string;
    summary?: string;
    keyPoints?: string[];
    extractedItems?: Array<{ label: string; value: string }>;
    studyQuestions?: Array<{ question: string; answer: string }>;
  };
}

interface ResearchPollResponse {
  id: string;
  status: string;
  error: unknown;
  report: string;
  thoughts: string[];
  actions: Array<{ type: string; detail: string }>;
  images: Array<{ mimeType: string; data: string }>;
  stepCount: number;
}

export function StudioAndAIView({ userProjects, onAddProject, onOpenDiscovery }: StudioAndAIViewProps) {
  const [tab, setTab] = useState<'decisions' | 'docs' | 'research' | 'inventions'>('decisions');

  // 1. Gemini Decision 1 (Teach It Back & Sort/Score)
  const [decisionMode, setDecisionMode] = useState<'teach_back' | 'sort_query'>('teach_back');
  const [selectedPromptIdx, setSelectedPromptIdx] = useState(0);
  const [studentText, setStudentText] = useState('');
  const [decisionLoading, setDecisionLoading] = useState(false);
  const [decisionError, setDecisionError] = useState<string | null>(null);
  const [decisionAnswers, setDecisionAnswers] = useState<Record<string, DecisionAnswer> | null>(null);

  // 2. Gemini 4 Hydrogen Document & File Analysis
  const [docFile, setDocFile] = useState<File | null>(null);
  const [docQuestion, setDocQuestion] = useState('');
  const [docSubject, setDocSubject] = useState('ICSE Classes 9–10 STEM');
  const [docLoading, setDocLoading] = useState(false);
  const [docError, setDocError] = useState<string | null>(null);
  const [docResult, setDocResult] = useState<DocAnalysisResponse | null>(null);

  // 3. Gemini Deep Research Agent (deep-research-preview-04-2026)
  const [researchTopic, setResearchTopic] = useState('');
  const [collabPlan, setCollabPlan] = useState(true);
  const [interactionId, setInteractionId] = useState<string | null>(null);
  const [awaitingApproval, setAwaitingApproval] = useState(false);
  const [planFeedback, setPlanFeedback] = useState('');
  const [researchLoading, setResearchLoading] = useState(false);
  const [researchError, setResearchError] = useState<string | null>(null);
  const [researchData, setResearchData] = useState<ResearchPollResponse | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  // 4. Virtual Invention Studio form
  const [projTitle, setProjTitle] = useState('');
  const [projCat, setProjCat] = useState<InventionProject['category']>('Robotics & IoT');
  const [projBoard, setProjBoard] = useState('ESP32 (3.3 V) + Breadboard');
  const [projProblem, setProjProblem] = useState('');
  const [projComps, setProjComps] = useState('');
  const [projLogic, setProjLogic] = useState('');

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) window.clearTimeout(pollTimerRef.current);
    };
  }, []);

  const runDecisionEval = async (e: React.FormEvent) => {
    e.preventDefault();
    setDecisionError(null);
    setDecisionAnswers(null);
    setDecisionLoading(true);
    try {
      const promptItem = TEACH_BACK_PROMPTS[selectedPromptIdx];
      const resp = await fetch('/api/decisions/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: decisionMode,
          conceptTitle: promptItem.title,
          referenceSummary: promptItem.reference,
          studentExplanation: studentText,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || `Evaluation failed (${resp.status})`);
      }
      setDecisionAnswers(data.answers);
    } catch (err) {
      setDecisionError(err instanceof Error ? err.message : 'Unable to score explanation.');
    } finally {
      setDecisionLoading(false);
    }
  };

  const runDocAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docFile) {
      setDocError('Select a PDF, DOCX, XLSX, PPTX, CSV, or TXT study file first.');
      return;
    }
    setDocError(null);
    setDocLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', docFile);
      formData.append('subject', docSubject);
      if (docQuestion.trim()) {
        formData.append('question', docQuestion.trim());
      }
      const resp = await fetch('/api/analyze-doc', { method: 'POST', body: formData });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || `Document analysis failed (${resp.status})`);
      }
      setDocResult(data);
    } catch (err) {
      setDocError(err instanceof Error ? err.message : 'Failed to analyze document.');
    } finally {
      setDocLoading(false);
    }
  };

  const pollResearch = async (id: string, isPlanningTurn: boolean) => {
    try {
      const resp = await fetch(`/api/research/${encodeURIComponent(id)}`);
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || `Polling failed (${resp.status})`);
      }
      setResearchData(data);
      if (data.status === 'completed') {
        setResearchLoading(false);
        setAwaitingApproval(isPlanningTurn);
      } else if (data.status === 'failed') {
        setResearchLoading(false);
        setResearchError(typeof data.error === 'string' ? data.error : 'Deep Research interaction failed.');
      } else {
        pollTimerRef.current = window.setTimeout(() => pollResearch(id, isPlanningTurn), 4500);
      }
    } catch (err) {
      setResearchLoading(false);
      setResearchError(err instanceof Error ? err.message : 'Polling error.');
    }
  };

  const startDeepResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pollTimerRef.current) window.clearTimeout(pollTimerRef.current);
    setResearchError(null);
    setResearchData(null);
    setAwaitingApproval(false);
    setResearchLoading(true);
    try {
      const resp = await fetch('/api/research/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: researchTopic, collaborativePlanning: collabPlan }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || `Failed to start Deep Research (${resp.status})`);
      }
      setInteractionId(data.interactionId);
      pollResearch(data.interactionId, Boolean(data.collaborativePlanning));
    } catch (err) {
      setResearchLoading(false);
      setResearchError(err instanceof Error ? err.message : 'Unable to start research.');
    }
  };

  const continueDeepResearch = async (approve: boolean) => {
    if (!interactionId) return;
    if (pollTimerRef.current) window.clearTimeout(pollTimerRef.current);
    setResearchError(null);
    setAwaitingApproval(false);
    setResearchLoading(true);
    try {
      const resp = await fetch('/api/research/continue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          previousInteractionId: interactionId,
          feedback: planFeedback,
          approve,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || `Failed to continue research (${resp.status})`);
      }
      // Update active interaction ID to newly returned child interaction ID
      setInteractionId(data.interactionId);
      setPlanFeedback('');
      pollResearch(data.interactionId, !approve);
    } catch (err) {
      setResearchLoading(false);
      setResearchError(err instanceof Error ? err.message : 'Failed to continue research.');
    }
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim() || !projProblem.trim()) return;
    onAddProject({
      title: projTitle.trim(),
      category: projCat,
      board: projBoard.trim() || 'Low-Voltage Prototype',
      problemStatement: projProblem.trim(),
      components: projComps
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      logicSteps: projLogic
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      safetyNote: 'Student design blueprint — keep prototypes strictly under 5 V DC and review with a teacher or guardian before assembly.',
    });
    setProjTitle('');
    setProjProblem('');
    setProjComps('');
    setProjLogic('');
  };

  const allProjects = [...userProjects, ...DEFAULT_INVENTION_PROJECTS];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            AI Study Tools, Calibrated Rubrics & Virtual Invention Studio
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white">
            Create, Analyse & Verify
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            All AI features run securely on the server via official Gemini APIs and are clearly labelled. Explore the{' '}
            <button type="button" onClick={onOpenDiscovery} className="text-sky-600 dark:text-sky-400 underline">
              Concept Map & Glossary
            </button>{' '}
            for offline reference tools.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 overflow-x-auto">
          {([
            ['decisions', 'Teach It Back & Sorter'],
            ['docs', 'Analyze Docs & Files'],
            ['research', 'Deep Research'],
            ['inventions', 'Invention Studio'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-2 text-xs font-semibold rounded-md whitespace-nowrap transition-colors ${
                tab === id
                  ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: GEMINI DECISION 1 — TEACH IT BACK & STUDY QUESTION SORTER */}
      {tab === 'decisions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={runDecisionEval} className="lg:col-span-6 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-5">
            <div className="flex gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => {
                  setDecisionMode('teach_back');
                  setDecisionAnswers(null);
                  setDecisionError(null);
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-md ${decisionMode === 'teach_back' ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white' : 'text-slate-500'}`}
              >
                Teach It Back Rubric
              </button>
              <button
                type="button"
                onClick={() => {
                  setDecisionMode('sort_query');
                  setDecisionAnswers(null);
                  setDecisionError(null);
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-md ${decisionMode === 'sort_query' ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white' : 'text-slate-500'}`}
              >
                Sort & Classify Study Query
              </button>
            </div>

            {decisionMode === 'teach_back' ? (
              <div className="space-y-2">
                <label htmlFor="tb-topic" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Choose a Concept to Explain in Your Own Words
                </label>
                <select
                  id="tb-topic"
                  value={selectedPromptIdx}
                  onChange={(e) => setSelectedPromptIdx(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                >
                  {TEACH_BACK_PROMPTS.map((p, idx) => (
                    <option key={p.title} value={idx}>{p.title}</option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Paste any ICSE homework question or curiosity prompt to sort its subject, cognitive difficulty tier, and whether a Virtual Lab is recommended.
              </p>
            )}

            <div className="space-y-1.5">
              <label htmlFor="decision-input" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {decisionMode === 'teach_back' ? 'Your Explanation (2–5 sentences)' : 'Study Question or Topic'}
              </label>
              <textarea
                id="decision-input"
                rows={5}
                required
                value={studentText}
                onChange={(e) => setStudentText(e.target.value)}
                placeholder={
                  decisionMode === 'teach_back'
                    ? 'Explain how and why this concept works in your own words...'
                    : 'e.g., Why does a concave mirror produce an inverted image beyond focus F?'
                }
                className="w-full p-3.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
            </div>

            <button
              type="submit"
              disabled={decisionLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white"
            >
              {decisionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {decisionMode === 'teach_back' ? 'Evaluate with Calibrated Rubric' : 'Sort & Score Question'}
            </button>
          </form>

          <div className="lg:col-span-6 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-5">
            <div>
              <p className="text-xs text-slate-500">AI-Evaluated Calibrated Output · Powered by Gemini Decision 1</p>
              <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white mt-0.5">
                Rubric & Classification Results
              </h2>
            </div>

            {decisionError && (
              <div className="p-4 rounded-lg border border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{decisionError}</span>
              </div>
            )}

            {!decisionAnswers && !decisionError && !decisionLoading && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Submit an explanation or study prompt on the left to see calibrated mastery probabilities, yes/no checks, and recommended next learning actions.
              </p>
            )}

            {decisionAnswers && (
              <div className="space-y-4">
                {Object.entries(decisionAnswers).map(([key, ans]) => (
                  <div key={key} className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                        {key.replace(/_/g, ' ')}
                      </p>
                      <span className="font-mono text-xs text-slate-500 tabular-nums">
                        Confidence: {(ans.confidence * 100).toFixed(1)}%
                      </span>
                    </div>

                    {ans.type === 'noul' && typeof ans.noul === 'number' && (
                      <div className="space-y-1.5">
                        <p className="text-sm font-semibold text-slate-950 dark:text-white">
                          {ans.noul >= 0.5 ? 'Yes' : 'No'} · P(Yes) = {(ans.noul * 100).toFixed(1)}%
                        </p>
                        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div className="h-full bg-sky-500" style={{ width: `${Math.round(ans.noul * 100)}%` }} />
                        </div>
                      </div>
                    )}

                    {ans.type === 'choice' && ans.choice && (
                      <div className="space-y-1.5">
                        <p className="text-base font-display font-semibold text-sky-600 dark:text-sky-400 capitalize">
                          {ans.choice.replace(/_/g, ' ')}
                        </p>
                        {ans.probabilities && (
                          <div className="grid grid-cols-2 gap-1.5 pt-1">
                            {Object.entries(ans.probabilities)
                              .sort(([, a], [, b]) => b - a)
                              .slice(0, 4)
                              .map(([optKey, prob]) => (
                                <div key={optKey} className="flex justify-between text-xs font-mono text-slate-600 dark:text-slate-400">
                                  <span className="truncate">{optKey.replace(/_/g, ' ')}</span>
                                  <span>{(prob * 100).toFixed(0)}%</span>
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                    )}

                    {ans.type === 'score' && typeof ans.score === 'number' && (
                      <div className="space-y-1.5">
                        <p className="font-mono text-lg font-bold text-emerald-600 dark:text-emerald-400">
                          Score: {ans.score.toFixed(2)} / {ans.legend ? Object.keys(ans.legend).length - 1 : 4}
                        </p>
                        {ans.legend && (
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            {ans.legend[String(Math.round(ans.score))]}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: GEMINI 4 HYDROGEN — ANALYZE DOCS & FILES */}
      {tab === 'docs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={runDocAnalysis} className="lg:col-span-5 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                Upload Study Document
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Supports PDF (.pdf), Word (.docx), Excel (.xlsx), PowerPoint (.pptx), CSV, and TXT files (max 20 MB).
              </p>
            </div>

            <label className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-sky-500 cursor-pointer text-center gap-2">
              <FileUp className="w-6 h-6 text-sky-500" />
              <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {docFile ? docFile.name : 'Choose a file to upload'}
              </span>
              <span className="text-xs text-slate-500">
                {docFile ? `${(docFile.size / 1024).toFixed(1)} KB` : '.pdf · .docx · .xlsx · .pptx · .csv · .txt'}
              </span>
              <input
                type="file"
                accept=".pdf,.docx,.xlsx,.pptx,.csv,.txt,.md"
                onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>

            <div className="space-y-1.5">
              <label htmlFor="doc-subj" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Subject Context
              </label>
              <input
                id="doc-subj"
                type="text"
                value={docSubject}
                onChange={(e) => setDocSubject(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="doc-q" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Optional Specific Question (leave blank for full summary + structured extraction)
              </label>
              <textarea
                id="doc-q"
                rows={3}
                value={docQuestion}
                onChange={(e) => setDocQuestion(e.target.value)}
                placeholder="e.g., Extract all equations and summarize the experimental conclusion..."
                className="w-full p-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
            </div>

            <button
              type="submit"
              disabled={docLoading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white"
            >
              {docLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {docQuestion.trim() ? 'Ask Grounded Question' : 'Analyze & Extract Key Points'}
            </button>
          </form>

          <div className="lg:col-span-7 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-5">
            <div>
              <p className="text-xs text-slate-500">AI-Generated Grounded Analysis · Powered by Gemini 4 Hydrogen</p>
              <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white mt-0.5">
                Extracted Notes, Data & Q&A
              </h2>
            </div>

            {docError && (
              <div className="p-4 rounded-lg border border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{docError}</span>
              </div>
            )}

            {!docResult && !docError && !docLoading && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Upload a worksheet, class handout, spreadsheet lab table, or presentation to generate structured notes, extracted formulas, and revision questions grounded strictly in your file.
              </p>
            )}

            {docResult && docResult.mode === 'qa' && (
              <div className="space-y-3">
                <p className="text-xs font-mono text-sky-600 dark:text-sky-400">Grounded in: {docResult.fileName}</p>
                <div className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {docResult.answer}
                </div>
              </div>
            )}

            {docResult && docResult.mode === 'structured' && docResult.analysis && (
              <div className="space-y-5">
                <div>
                  <p className="text-xs text-slate-500">{docResult.fileName} · {docResult.analysis.detectedSubject}</p>
                  <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white mt-0.5">
                    {docResult.analysis.title || docResult.fileName}
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
                    {docResult.analysis.summary}
                  </p>
                </div>

                {docResult.analysis.keyPoints && docResult.analysis.keyPoints.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase text-slate-500">Key Takeaways</h4>
                    <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {docResult.analysis.keyPoints.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {docResult.analysis.extractedItems && docResult.analysis.extractedItems.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase text-slate-500">Extracted Formulas & Structured Data</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {docResult.analysis.extractedItems.map((it, i) => (
                        <div key={i} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">{it.label}</p>
                          <p className="font-mono text-xs text-sky-600 dark:text-sky-400 mt-1">{it.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {docResult.analysis.studyQuestions && docResult.analysis.studyQuestions.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase text-slate-500">Grounded Revision Questions</h4>
                    <div className="space-y-2.5">
                      {docResult.analysis.studyQuestions.map((sq, i) => (
                        <div key={i} className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900 space-y-1">
                          <p className="text-sm font-medium text-slate-900 dark:text-white">Q{i + 1}. {sq.question}</p>
                          <p className="text-xs text-slate-600 dark:text-slate-400">{sq.answer}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: GEMINI DEEP RESEARCH AGENT */}
      {tab === 'research' && (
        <div className="space-y-6">
          <form onSubmit={startDeepResearch} className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4">
            <div className="space-y-1">
              <p className="text-xs text-slate-500">Autonomous Web Research · Gemini Deep Research Agent (requires billing-enabled API key in Settings &gt; Secrets)</p>
              <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                Deep Science, History & Technology Research
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={researchTopic}
                onChange={(e) => setResearchTopic(e.target.value)}
                placeholder="e.g., Compare real-world efficiency of green hydrogen electrolysis technologies in 2026..."
                className="flex-1 px-4 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
              <button
                type="submit"
                disabled={researchLoading}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white whitespace-nowrap"
              >
                {researchLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                Run Deep Research
              </button>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={collabPlan}
                onChange={(e) => setCollabPlan(e.target.checked)}
                className="accent-sky-600"
              />
              Use collaborative planning (review & approve the research plan before full execution)
            </label>
          </form>

          {researchError && (
            <div className="p-4 rounded-xl border border-rose-500/40 bg-rose-50 dark:bg-rose-950/30 text-xs sm:text-sm text-rose-800 dark:text-rose-200 flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold">Deep Research Request Could Not Complete</p>
                <p>{researchError}</p>
              </div>
            </div>
          )}

          {(researchLoading || researchData) && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Live Proof of Work Timeline */}
              <div className="lg:col-span-4 p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-950 dark:text-white">Live Research Progress</h3>
                  <span className="font-mono text-xs text-sky-600 dark:text-sky-400">
                    {researchData?.status || 'starting'}
                  </span>
                </div>

                {researchData?.actions && researchData.actions.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-500">Web Searches & Sources Read</p>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto">
                      {researchData.actions.map((act, idx) => (
                        <div key={idx} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 text-xs">
                          <span className="font-semibold text-sky-600 dark:text-sky-400">{act.type}: </span>
                          <span className="text-slate-600 dark:text-slate-300 break-words">{act.detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {researchData?.thoughts && researchData.thoughts.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-500">Reasoning Summaries</p>
                    <div className="space-y-1.5 max-h-56 overflow-y-auto">
                      {researchData.thoughts.map((t, idx) => (
                        <p key={idx} className="text-xs text-slate-600 dark:text-slate-400 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900">
                          {t}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Research Report / Plan Approval */}
              <div className="lg:col-span-8 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-5">
                {awaitingApproval && (
                  <div className="p-4 rounded-xl border border-sky-500/40 bg-sky-50/50 dark:bg-sky-950/30 space-y-3">
                    <p className="text-sm font-semibold text-slate-950 dark:text-white">
                      Review Research Plan Before Full Execution
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={planFeedback}
                        onChange={(e) => setPlanFeedback(e.target.value)}
                        placeholder="Optional refinement (e.g., focus more on Class 10 ICSE chemistry equations)..."
                        className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                      />
                      <button
                        type="button"
                        onClick={() => continueDeepResearch(false)}
                        className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700"
                      >
                        Refine Plan
                      </button>
                      <button
                        type="button"
                        onClick={() => continueDeepResearch(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Run
                      </button>
                    </div>
                  </div>
                )}

                {researchData?.report ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {researchData.report}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-sky-500" />
                    Gathering sources and synthesizing report...
                  </div>
                )}

                {researchData?.images && researchData.images.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                    {researchData.images.map((img, i) => (
                      <img
                        key={i}
                        src={`data:${img.mimeType};base64,${img.data}`}
                        alt={`Generated research visualization ${i + 1}`}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-800"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: VIRTUAL INVENTION STUDIO & PROJECT GALLERY */}
      {tab === 'inventions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
              Student Project & Maker Blueprints
            </h2>
            {allProjects.map((p) => (
              <article key={p.id} className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-3">
                <p className="text-xs text-slate-500">
                  {p.category} · {p.board} {p.isUserCreated ? '· Saved by You' : ''}
                </p>
                <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">{p.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">{p.problemStatement}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white mb-1">Components</p>
                    <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                      {p.components.map((c) => <li key={c}>{c}</li>)}
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white mb-1">Control Logic</p>
                    <ol className="list-decimal pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                      {p.logicSteps.map((s) => <li key={s}>{s}</li>)}
                    </ol>
                  </div>
                </div>
                <p className="text-xs text-amber-700 dark:text-amber-300 pt-2 border-t border-slate-200 dark:border-slate-800">
                  Safety Note: {p.safetyNote}
                </p>
              </article>
            ))}
          </div>

          <form onSubmit={handleCreateProject} className="lg:col-span-5 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4">
            <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              Design Your Own Invention Blueprint
            </h2>
            <p className="text-xs text-slate-500">
              Saved privately to your browser—never shared publicly without guardian consent.
            </p>
            <input
              type="text"
              required
              value={projTitle}
              onChange={(e) => setProjTitle(e.target.value)}
              placeholder="Project title (e.g., Smart Plant Soil Moisture Alert)"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={projCat}
                onChange={(e) => setProjCat(e.target.value as InventionProject['category'])}
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              >
                <option value="Robotics & IoT">Robotics & IoT</option>
                <option value="Physics Apparatus">Physics Apparatus</option>
                <option value="Math Visualizer">Math Visualizer</option>
                <option value="Eco-Science">Eco-Science</option>
              </select>
              <input
                type="text"
                value={projBoard}
                onChange={(e) => setProjBoard(e.target.value)}
                placeholder="Platform / Board"
                className="px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
            </div>
            <textarea
              rows={2}
              required
              value={projProblem}
              onChange={(e) => setProjProblem(e.target.value)}
              placeholder="What real-world problem does your invention solve?"
              className="w-full p-3 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            />
            <input
              type="text"
              value={projComps}
              onChange={(e) => setProjComps(e.target.value)}
              placeholder="Components (comma-separated: ESP32, Soil Sensor, LED)"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            />
            <textarea
              rows={3}
              value={projLogic}
              onChange={(e) => setProjLogic(e.target.value)}
              placeholder="Step-by-step logic (one step per line)..."
              className="w-full p-3 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white"
            >
              <Plus className="w-4 h-4" /> Save Blueprint Locally
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
