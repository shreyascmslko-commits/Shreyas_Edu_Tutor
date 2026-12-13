import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Pause, Play, RotateCcw, Timer } from 'lucide-react';

interface FocusTimerWidgetProps {
  onCompleteSession: (minutes: number) => void;
}

const PRESETS = [
  { id: 'pomodoro', label: '25m Focus', minutes: 25 },
  { id: 'sprint', label: '15m Sprint', minutes: 15 },
  { id: 'break', label: '5m Break', minutes: 5 },
] as const;

export function FocusTimerWidget({ onCompleteSession }: FocusTimerWidgetProps) {
  const [presetId, setPresetId] = useState<(typeof PRESETS)[number]['id']>('pomodoro');
  const activePreset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];

  const [secondsLeft, setSecondsLeft] = useState(activePreset.minutes * 60);
  const [running, setRunning] = useState(false);
  const [completedBanner, setCompletedBanner] = useState<string | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (activePreset.id !== 'break') {
            onCompleteSession(activePreset.minutes);
            setCompletedBanner(`+${activePreset.minutes} study minutes logged to your profile!`);
          } else {
            setCompletedBanner('Break complete—ready for your next revision sprint.');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, activePreset, onCompleteSession]);

  const selectPreset = (id: (typeof PRESETS)[number]['id']) => {
    const next = PRESETS.find((p) => p.id === id) ?? PRESETS[0];
    setPresetId(id);
    setRunning(false);
    setSecondsLeft(next.minutes * 60);
    setCompletedBanner(null);
  };

  const totalSeconds = activePreset.minutes * 60;
  const progressRatio = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4 text-sky-500" />
          <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            Deep Focus Study Timer
          </h2>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">Auto-logs study time</span>
      </div>

      {/* Preset tabs */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => selectPreset(p.id)}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              presetId === p.id
                ? 'bg-white dark:bg-sky-600 text-slate-950 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Animated Circular Countdown */}
      <div className="flex items-center gap-6">
        <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
          <svg className="w-28 h-28 -rotate-90" viewBox="0 0 104 104">
            <circle
              cx="52"
              cy="52"
              r={radius}
              stroke="currentColor"
              strokeWidth="6"
              fill="none"
              className="text-slate-200 dark:text-slate-800"
            />
            <motion.circle
              cx="52"
              cy="52"
              r={radius}
              stroke={activePreset.id === 'break' ? '#10b981' : '#0284c7'}
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </svg>
          <span className="absolute font-mono tabular-nums text-xl font-bold text-slate-950 dark:text-white">
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </span>
        </div>

        <div className="flex-1 space-y-3">
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {running
              ? 'Focus session active. Stay on one chapter or virtual lab until the ring completes.'
              : 'Use Pomodoro intervals to master tough ICSE derivations without fatigue.'}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) setSecondsLeft(activePreset.minutes * 60);
                setCompletedBanner(null);
                setRunning((r) => !r);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors"
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'Pause' : 'Start'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(activePreset.minutes * 60);
                setCompletedBanner(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {completedBanner && (
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-800 dark:text-emerald-200">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{completedBanner}</span>
        </div>
      )}
    </div>
  );
}
