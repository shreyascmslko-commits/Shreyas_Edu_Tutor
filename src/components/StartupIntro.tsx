import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const INTRO_SESSION_KEY = 'conceptverse_startup_intro_v1';

interface StartupIntroProps {
  forceShowKey?: number;
}

const BRAND_LETTERS = 'ConceptVerse'.split('');

export function StartupIntro({ forceShowKey = 0 }: StartupIntroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== 'seen';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (forceShowKey > 0) {
      setVisible(true);
    }
  }, [forceShowKey]);

  useEffect(() => {
    if (prefersReducedMotion && visible) {
      setVisible(false);
      try {
        window.sessionStorage.setItem(INTRO_SESSION_KEY, 'seen');
      } catch {
        // ignore
      }
      return;
    }

    if (!visible) return;

    const timer = window.setTimeout(() => {
      setVisible(false);
      try {
        window.sessionStorage.setItem(INTRO_SESSION_KEY, 'seen');
      } catch {
        // ignore
      }
    }, 2050);

    return () => window.clearTimeout(timer);
  }, [visible, prefersReducedMotion]);

  const dismiss = () => {
    setVisible(false);
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, 'seen');
    } catch {
      // ignore
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="conceptverse-startup"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03, filter: 'blur(6px)' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#060914] text-white overflow-hidden select-none"
          role="dialog"
          aria-label="ConceptVerse startup animation"
        >
          {/* Ambient radial optics backdrop */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 44%, rgba(14,165,233,0.22) 0%, rgba(99,102,241,0.12) 30%, rgba(6,9,20,0) 68%)',
            }}
          />

          {/* Orbital Prism & Light Dispersion Vector */}
          <div className="relative flex flex-col items-center justify-center px-6">
            <motion.svg
              viewBox="0 0 280 180"
              className="w-64 sm:w-80 h-44 overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="cvPrismEdge" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="50%" stopColor="#818cf8" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
                <linearGradient id="cvBeamIn" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.95" />
                </linearGradient>
              </defs>

              {/* Rotating outer orbital ring */}
              <motion.ellipse
                cx="140"
                cy="94"
                rx="108"
                ry="34"
                fill="none"
                stroke="#38bdf8"
                strokeOpacity="0.22"
                strokeWidth="1"
                strokeDasharray="6 6"
                initial={{ rotate: -18, opacity: 0, scale: 0.85 }}
                animate={{ rotate: 12, opacity: 1, scale: 1 }}
                transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: '140px 94px' }}
              />
              <motion.ellipse
                cx="140"
                cy="94"
                rx="88"
                ry="48"
                fill="none"
                stroke="#818cf8"
                strokeOpacity="0.2"
                strokeWidth="1"
                initial={{ rotate: 24, opacity: 0, scale: 0.85 }}
                animate={{ rotate: -8, opacity: 1, scale: 1 }}
                transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: '140px 94px' }}
              />

              {/* Incoming white light beam */}
              <motion.line
                x1="8"
                y1="108"
                x2="112"
                y2="92"
                stroke="url(#cvBeamIn)"
                strokeWidth="2.5"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.15, ease: 'easeOut' }}
              />

              {/* Refracted spectrum rays exiting prism */}
              {[
                { y2: 74, color: '#38bdf8', delay: 0.48 },
                { y2: 88, color: '#818cf8', delay: 0.53 },
                { y2: 102, color: '#34d399', delay: 0.58 },
                { y2: 116, color: '#fbbf24', delay: 0.63 },
              ].map((ray) => (
                <motion.line
                  key={ray.color}
                  x1="164"
                  y1="92"
                  x2="272"
                  y2={ray.y2}
                  stroke={ray.color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeOpacity="0.9"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  transition={{ duration: 0.5, delay: ray.delay, ease: [0.16, 1, 0.3, 1] }}
                />
              ))}

              {/* Central Crystal Prism */}
              <motion.polygon
                points="140,34 184,126 96,126"
                fill="rgba(15, 23, 42, 0.72)"
                stroke="url(#cvPrismEdge)"
                strokeWidth="2.2"
                strokeLinejoin="round"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: '140px 90px' }}
              />

              {/* Internal prism facet */}
              <motion.line
                x1="140"
                y1="34"
                x2="140"
                y2="126"
                stroke="#38bdf8"
                strokeOpacity="0.35"
                strokeWidth="1"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.45, delay: 0.25 }}
              />

              {/* Orbiting electron nodes */}
              <motion.circle
                cx="248"
                cy="94"
                r="3.2"
                fill="#38bdf8"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, duration: 0.35 }}
              />
              <motion.circle
                cx="32"
                cy="94"
                r="2.6"
                fill="#34d399"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, duration: 0.35 }}
              />
            </motion.svg>

            {/* Kinetic brand reveal */}
            <div className="mt-2 flex items-center justify-center overflow-hidden">
              {BRAND_LETTERS.map((char, index) => (
                <motion.span
                  key={`${char}-${index}`}
                  initial={{ y: 26, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.42,
                    delay: 0.32 + index * 0.032,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`font-display text-3xl sm:text-5xl font-bold tracking-tight ${
                    index >= 7 ? 'text-sky-400' : 'text-white'
                  }`}
                >
                  {char}
                </motion.span>
              ))}
            </div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.78 }}
              className="mt-3 text-xs sm:text-sm tracking-[0.22em] uppercase text-slate-300 font-medium"
            >
              Understand · Experiment · Discover
            </motion.p>

            {/* Sleek precision loading sweep bar */}
            <div className="mt-7 w-48 h-1 rounded-full bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.85, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: '0% 50%' }}
                className="h-full bg-gradient-to-r from-sky-400 via-indigo-400 to-emerald-400"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={dismiss}
            className="absolute bottom-7 right-7 px-3.5 py-1.5 rounded-lg border border-slate-700/80 text-xs font-medium text-slate-300 hover:text-white hover:border-slate-500 transition-colors cursor-pointer"
          >
            Skip Intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
