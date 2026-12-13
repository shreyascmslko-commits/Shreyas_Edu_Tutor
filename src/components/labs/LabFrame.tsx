import React, { useState } from 'react';
import { CheckCircle2, Compass, RotateCcw, Sparkles } from 'lucide-react';

export interface LabChallenge {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface LabFrameProps {
  title: string;
  discipline: string;
  level: string;
  objectives: string[];
  theory: string;
  formula: string;
  apparatus: string[];
  guidedSteps: string[];
  predictionPrompt: string;
  predictionOptions: string[];
  predictionAnswerIndex: number;
  predictionFeedback: string;
  observationText: string;
  conclusionText: string;
  challenge: LabChallenge;
  onReset: () => void;
  stage: React.ReactNode;
  controls: React.ReactNode;
  readouts: React.ReactNode;
}

export function LabFrame({
  title,
  discipline,
  level,
  objectives,
  theory,
  formula,
  apparatus,
  guidedSteps,
  predictionPrompt,
  predictionOptions,
  predictionAnswerIndex,
  predictionFeedback,
  observationText,
  conclusionText,
  challenge,
  onReset,
  stage,
  controls,
  readouts,
}: LabFrameProps) {
  const [mode, setMode] = useState<'guided' | 'explore'>('guided');
  const [predictionChoice, setPredictionChoice] = useState<number | null>(null);
  const [challengeChoice, setChallengeChoice] = useState<number | null>(null);

  return (
    <div className="space-y-6">
      {/* Lab Header & Mode Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {discipline} · {level} · Deterministic Virtual Lab
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
            {title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setMode('guided')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'guided'
                  ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Compass className="w-3.5 h-3.5" /> Guided Mode
            </button>
            <button
              type="button"
              onClick={() => setMode('explore')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'explore'
                  ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Exploration Mode
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onReset();
              setPredictionChoice(null);
              setChallengeChoice(null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Lab
          </button>
        </div>
      </div>

      {/* Guided Mode: Pre-Experiment Prediction Prompt */}
      {mode === 'guided' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322]">
          <div className="lg:col-span-5 space-y-2">
            <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">Step-by-Step Guided Procedure</p>
            <ol className="list-decimal pl-4 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {guidedSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          <div className="lg:col-span-7 space-y-2.5 lg:border-l border-slate-200 dark:border-slate-800 lg:pl-5">
            <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">Predict Before You Experiment</p>
            <p className="text-sm font-medium text-slate-900 dark:text-white">{predictionPrompt}</p>
            <div className="flex flex-wrap gap-2">
              {predictionOptions.map((opt, idx) => {
                const picked = predictionChoice === idx;
                const correct = idx === predictionAnswerIndex;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPredictionChoice(idx)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      picked
                        ? correct
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200'
                          : 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-sky-500'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {predictionChoice !== null && (
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{predictionFeedback}</p>
            )}
          </div>
        </div>
      )}

      {/* Two-Zone Sandbox Layout: Stage (left ~65%) + Control & Readouts (right ~35%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Interactive Simulation Stage */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101D] p-4 sm:p-5 overflow-hidden">
            {stage}
          </div>

          {/* Live Numeric Readouts Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{readouts}</div>

          {/* Live Observation & Why It Occurs */}
          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white">Live Observation & Explanation</h3>
              <span className="font-mono text-xs text-sky-700 dark:text-sky-300">{formula}</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{observationText}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
              Conclusion: {conclusionText}
            </p>
          </div>
        </div>

        {/* Right Control & Concept Deck */}
        <div className="lg:col-span-4 space-y-5">
          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4">
            <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              Instrument Controls
            </h3>
            {controls}
          </div>

          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-3 text-xs">
            <div>
              <p className="font-semibold text-slate-900 dark:text-white mb-1">Learning Objectives</p>
              <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                {objectives.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <p className="font-semibold text-slate-900 dark:text-white mb-1">Theory & Apparatus</p>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{theory}</p>
              <p className="text-slate-500 dark:text-slate-400 mt-2">
                Virtual Components: {apparatus.join(' · ')}
              </p>
            </div>
          </div>

          {/* Post-Lab Challenge Check */}
          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-3">
            <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">Lab Challenge Question</p>
            <p className="text-sm font-medium text-slate-900 dark:text-white">{challenge.question}</p>
            <div className="space-y-2">
              {challenge.options.map((opt, idx) => {
                const picked = challengeChoice === idx;
                const isCorrect = idx === challenge.correctIndex;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setChallengeChoice(idx)}
                    className={`w-full text-left px-3 py-2 text-xs rounded-lg border transition-colors ${
                      picked
                        ? isCorrect
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100'
                          : 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100'
                        : 'border-slate-200 dark:border-slate-800 hover:border-sky-500/60 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {challengeChoice !== null && (
              <p className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5 pt-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{challenge.explanation}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ReadoutBox({ label, value, unit }: { label: string; value: string | number; unit?: string }) {
  return (
    <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322]">
      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{label}</p>
      <p className="font-mono tabular-nums text-base sm:text-lg font-semibold text-slate-950 dark:text-white mt-1 truncate">
        {value} {unit && <span className="text-xs font-normal text-slate-500">{unit}</span>}
      </p>
    </div>
  );
}

export function LabeledSlider({
  id,
  label,
  value,
  unit,
  min,
  max,
  step = 1,
  helper,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step?: number;
  helper?: string;
  onChange: (val: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <label htmlFor={id} className="font-medium text-slate-700 dark:text-slate-300">
          {label}
        </label>
        <span className="font-mono tabular-nums font-semibold text-sky-700 dark:text-sky-300">
          {value} {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-sky-500 cursor-pointer"
      />
      {helper && <p className="text-[11px] text-slate-500 dark:text-slate-400">{helper}</p>}
    </div>
  );
}
