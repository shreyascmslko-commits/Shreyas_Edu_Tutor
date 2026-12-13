import React from 'react';
import { motion } from 'motion/react';

interface AnimatedMasteryRingProps {
  percent: number;
  label: string;
  sublabel: string;
  accentHex?: string;
}

export function AnimatedMasteryRing({
  percent,
  label,
  sublabel,
  accentHex = '#0284c7',
}: AnimatedMasteryRingProps) {
  const safePct = Math.max(0, Math.min(100, percent));
  const r = 34;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - safePct / 100);

  return (
    <div className="flex items-center gap-4">
      <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
          <circle
            cx="40"
            cy="40"
            r={r}
            stroke="currentColor"
            strokeWidth="6"
            fill="none"
            className="text-slate-200 dark:text-slate-800"
          />
          <motion.circle
            cx="40"
            cy="40"
            r={r}
            stroke={accentHex}
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>
        <span className="absolute font-mono tabular-nums text-sm font-bold text-slate-950 dark:text-white">
          {safePct}%
        </span>
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-950 dark:text-white truncate">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{sublabel}</p>
      </div>
    </div>
  );
}
