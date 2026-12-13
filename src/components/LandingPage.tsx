import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Atom,
  BookOpen,
  Check,
  Compass,
  Copy,
  Cpu,
  FlaskConical,
  Lightbulb,
  LogIn,
  Mail,
  Microscope,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { SUBJECTS_DATA } from '../data/curriculumData';
import { LEARNING_PATHWAYS } from '../data/practiceAndDiscoveryData';
import { calculateRefraction } from '../engines/physicsEngine';
import { AppRoute, StudentAccountProfile, SubjectId } from '../types/conceptverse';

interface LandingPageProps {
  studentProfile: StudentAccountProfile | null;
  onNavigate: (route: AppRoute) => void;
  onOpenSubject: (subjectId: SubjectId) => void;
  onOpenLab: (labId: string) => void;
  onOpenSearch: () => void;
  onOpenSelfAnalysis: () => void;
  onOpenTutor: () => void;
  onReplayIntro: () => void;
  onResumeWhereLeftOff: () => void;
}

const FEATURED_LABS = [
  {
    id: 'phys-refraction',
    title: 'Refraction & Snell’s Law Lab',
    meta: 'Physics · Class 10 ICSE · Interactive Ray Tracing',
    summary: 'Bend light between air, water, glass, and diamond. Cross the critical angle to witness Total Internal Reflection.',
    image: '/src/assets/images/hero_conceptverse_optics_1797132097748.jpg',
    alt: 'Optical prism dispersing light across drafting geometry',
  },
  {
    id: 'chem-electrolysis',
    title: 'Hoffman Electrolysis Cell',
    meta: 'Chemistry · Class 10 ICSE · Stoichiometry & Ions',
    summary: 'Adjust DC voltage and duration to split acidified water in a verified 2:1 H₂:O₂ ratio or inspect aqueous brine.',
    image: '/src/assets/images/lab_chemistry_electrolysis_1797132097469.jpg',
    alt: 'Glass Hoffman voltameter electrolysis apparatus with rising bubbles',
  },
  {
    id: 'bio-cell',
    title: 'Interactive Eukaryotic Cell Explorer',
    meta: 'Biology · Class 9 ICSE · Organelle Ultrastructure',
    summary: 'Switch between Plant and Animal cells, click individual organelles, and inspect their ICSE physiological roles.',
    image: '/src/assets/images/lab_biology_cell_1797132098821.jpg',
    alt: 'Cross section of a plant cell showing chloroplasts, nucleus, and mitochondria',
  },
  {
    id: 'cs-arduino',
    title: 'ESP32 & Sensor Logic Workbench',
    meta: 'Robotics & AI · Class 9–10 · Virtual Hardware',
    summary: 'Tune ultrasonic distance, DHT11 temperature, and LDR light thresholds to trigger virtual servos, LEDs, and PWM fans.',
    image: '/src/assets/images/lab_robotics_microcontroller_1797132099402.jpg',
    alt: 'Isometric ESP32 microcontroller wired to ultrasonic sensor and breadboard LEDs',
  },
];

const STAGGER_CONTAINER = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.04 },
  },
};

const STAGGER_ITEM = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.36, ease: [0.16, 1, 0.3, 1] as const },
  },
};

export function LandingPage({
  studentProfile,
  onNavigate,
  onOpenSubject,
  onOpenLab,
  onOpenSearch,
  onOpenSelfAnalysis,
  onOpenTutor,
  onReplayIntro,
  onResumeWhereLeftOff,
}: LandingPageProps) {
  const [previewAngle, setPreviewAngle] = useState(42);
  const previewRefraction = calculateRefraction(previewAngle, 1.5, 1.0);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  const handleCopyEmail = () => {
    void navigator.clipboard?.writeText('shreyas.cms.lko@gmail.com');
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2000);
  };

  return (
    <div className="space-y-24 pb-12">
      {/* HERO SECTION WITH ANIMATED SCIENTIFIC CONSTELLATION BACKDROP */}
      <section className="relative pt-10 sm:pt-16 overflow-hidden">
        {/* Compositor-only animated orbital geometry */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-0 left-0 h-[520px] opacity-35 dark:opacity-45"
        >
          <svg className="w-full h-full" viewBox="0 0 1440 520" fill="none">
            <motion.circle
              cx="1180"
              cy="190"
              r="210"
              stroke="url(#heroOrbGrad)"
              strokeWidth="1"
              strokeDasharray="5 9"
              animate={{ rotate: 360 }}
              transition={{ duration: 54, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '1180px 190px' }}
            />
            <motion.circle
              cx="180"
              cy="340"
              r="145"
              stroke="url(#heroOrbGrad)"
              strokeWidth="1"
              strokeDasharray="4 8"
              animate={{ rotate: -360 }}
              transition={{ duration: 42, repeat: Infinity, ease: 'linear' }}
              style={{ transformOrigin: '180px 340px' }}
            />
            <motion.path
              d="M -40 430 Q 260 360, 560 415 T 1160 390 T 1500 420"
              stroke="url(#heroWaveGrad)"
              strokeWidth="1.5"
              fill="none"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
            />
            <defs>
              <linearGradient id="heroOrbGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.6" />
                <stop offset="50%" stopColor="#818cf8" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.5" />
              </linearGradient>
              <linearGradient id="heroWaveGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.05" />
                <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.05" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Left narrative column */}
            <motion.div
              variants={STAGGER_CONTAINER}
              initial="hidden"
              animate="visible"
              className="lg:col-span-6 flex flex-col justify-between space-y-8"
            >
              <div className="space-y-5">
                <motion.p
                  variants={STAGGER_ITEM}
                  className="text-sm font-medium text-sky-600 dark:text-sky-400"
                >
                  ICSE Classes 9 & 10 · Interactive STEM, Humanities & Robotics Platform
                </motion.p>
                <motion.h1
                  variants={STAGGER_ITEM}
                  className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.08] text-slate-950 dark:text-white [text-wrap:balance]"
                >
                  Understand. Experiment. Discover.
                </motion.h1>
                <motion.p
                  variants={STAGGER_ITEM}
                  className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed"
                >
                  ConceptVerse turns textbook formulas into living scientific instruments. Manipulate mirrors, balance atoms, flip 3D formula cards, code safe Python loops, wire virtual ESP32 sensors, and save every milestone to your student cloud account.
                </motion.p>
              </div>

              <motion.div variants={STAGGER_ITEM} className="flex flex-wrap items-center gap-3.5">
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => (studentProfile ? onResumeWhereLeftOff() : onNavigate('labs'))}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition-colors cursor-pointer"
                >
                  {studentProfile ? 'Resume Where You Left Off' : 'Start Learning in Virtual Labs'}
                  <ArrowRight className="w-4 h-4" />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onNavigate(studentProfile ? 'dashboard' : 'login')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4 text-sky-500" />
                  {studentProfile ? 'Open Dashboard' : 'Student Login'}
                </motion.button>

                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="inline-flex items-center gap-1.5 px-3.5 py-3 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  Smart Search (⌘K)
                </button>
              </motion.div>

              {/* Smart Features Quick Launch Strip */}
              <motion.div variants={STAGGER_ITEM} className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                <button
                  type="button"
                  onClick={onOpenTutor}
                  className="inline-flex items-center gap-1.5 font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Gemini Doubt Tutor
                </button>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <button
                  type="button"
                  onClick={onOpenSelfAnalysis}
                  className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  Student Self-Analysis
                </button>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <button
                  type="button"
                  onClick={onReplayIntro}
                  className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <Play className="w-3 h-3" />
                  Replay Intro
                </button>
              </motion.div>

              {/* Clean typographic proof strip */}
              <motion.div
                variants={STAGGER_ITEM}
                className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-slate-200 dark:border-slate-800"
              >
                <div>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-slate-950 dark:text-white">31</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Interactive virtual labs</p>
                </div>
                <div>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-slate-950 dark:text-white">7</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">ICSE & Robotics subjects</p>
                </div>
                <div>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-slate-950 dark:text-white">18</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">3D formula flashcards</p>
                </div>
                <div>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-slate-950 dark:text-white">Cloud</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Student resume sync</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Right focal visual + live Snell's law teaser */}
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.52, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] shadow-sm"
            >
              <div className="relative flex-1 min-h-[260px] bg-slate-900 overflow-hidden group">
                <img
                  src="/src/assets/images/hero_conceptverse_optics_1797132097748.jpg"
                  alt="Precision glass prism refracting white light across dark drafting slate"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#070B14]/90 via-[#070B14]/25 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-sky-300">
                      Live Optics Preview · Glass (n = 1.50) → Air (n = 1.00)
                    </p>
                    <motion.p
                      key={previewRefraction.isTotalInternalReflection ? 'tir' : 'refract'}
                      initial={{ opacity: 0.6, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18 }}
                      className="font-display text-lg font-semibold text-white"
                    >
                      {previewRefraction.isTotalInternalReflection
                        ? 'Total Internal Reflection Triggered'
                        : `Refracted Ray: ${previewRefraction.refractedAngleDeg}°`}
                    </motion.p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenLab('phys-refraction')}
                    className="px-3 py-1.5 text-xs font-semibold rounded-md bg-white/15 hover:bg-white/25 text-white backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open Full Lab
                  </button>
                </div>
              </div>

              {/* Interactive slider inside hero card */}
              <div className="p-5 space-y-3 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="hero-angle-slider" className="font-medium text-slate-700 dark:text-slate-300">
                    Try it now — Incident Angle (θ₁)
                  </label>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-sky-300 font-semibold">
                    {previewAngle}° · Critical θc = {previewRefraction.criticalAngleDeg}°
                  </span>
                </div>
                <input
                  id="hero-angle-slider"
                  type="range"
                  min={5}
                  max={75}
                  value={previewAngle}
                  onChange={(e) => setPreviewAngle(Number(e.target.value))}
                  className="w-full accent-sky-500 cursor-pointer"
                />
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Drag past <span className="font-mono font-medium">41.8°</span> to observe Total Internal Reflection—the exact principle powering optical fibre internet cables.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FEATURED VIRTUAL LABORATORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-3xl font-bold text-slate-950 dark:text-white">
              Featured Virtual Laboratories
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Every simulation runs on verified scientific and mathematical equations—paired with prediction prompts, guided steps, and challenge checks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('labs')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Browse all 31 labs <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {FEATURED_LABS.map((lab) => (
            <motion.button
              key={lab.id}
              type="button"
              variants={STAGGER_ITEM}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.18 }}
              onClick={() => onOpenLab(lab.id)}
              className="group text-left flex flex-col rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] hover:border-sky-500/60 transition-colors cursor-pointer"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-900">
                <img
                  src={lab.image}
                  alt={lab.alt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{lab.meta}</p>
                  <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                    {lab.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {lab.summary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-400 pt-2">
                  Launch simulation <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </motion.button>
          ))}
        </motion.div>
      </section>

      {/* SUBJECT UNIVERSE PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-3xl font-bold text-slate-950 dark:text-white">
            Seven Complete ICSE & Maker Subject Worlds
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Organised clearly into Class 9 ICSE, Class 10 ICSE, and Optional Enrichment—each with structured notes, SI-unit formula sheets, worked numericals, and printable revision sheets.
          </p>
        </div>

        <motion.div
          variants={STAGGER_CONTAINER}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.12 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {SUBJECTS_DATA.map((subject, idx) => (
            <motion.button
              key={subject.id}
              type="button"
              variants={STAGGER_ITEM}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.18 }}
              onClick={() => onOpenSubject(subject.id)}
              className="group text-left p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] hover:border-sky-500/60 transition-colors flex flex-col justify-between space-y-4 cursor-pointer"
            >
              <div className="space-y-2">
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  0{idx + 1}. {subject.chapters.length} Core Modules
                </p>
                <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                  {subject.name}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {subject.tagline}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400">
                Explore {subject.shortName}{' '}
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </motion.button>
          ))}
          <motion.button
            type="button"
            variants={STAGGER_ITEM}
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18 }}
            onClick={() => onNavigate('discovery')}
            className="group text-left p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/60 hover:border-sky-500/60 transition-colors flex flex-col justify-between space-y-4 cursor-pointer"
          >
            <div className="space-y-2">
              <p className="text-xs font-mono text-sky-600 dark:text-sky-400">Cross-Subject</p>
              <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                Concept Map & Glossary
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                See how trigonometry connects to optics, circuits power electrolysis, and waves guide ultrasonic robots.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400">
              Open Discovery Map{' '}
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </span>
          </motion.button>
        </motion.div>
      </section>

      {/* GUIDED PATHWAYS & COMPETITIVE DIFFERENTIATION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
              Guided Learning Pathways
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Move step by step from Class 9 prerequisites through Class 10 mastery with hands-on checkpoints.
            </p>
          </div>
          <div className="space-y-4">
            {LEARNING_PATHWAYS.map((path) => (
              <motion.div
                key={path.id}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.16 }}
                className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                    {path.title}
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {path.targetClass} · {path.durationLabel}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">{path.summary}</p>
                <div className="flex flex-wrap gap-3 pt-1">
                  {path.steps.map((step, i) => (
                    <button
                      key={step.title}
                      type="button"
                      onClick={() => (step.labId ? onOpenLab(step.labId) : onNavigate('practice'))}
                      className="text-xs font-medium text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
                    >
                      {i + 1}. {step.title}
                    </button>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Honest Research-Backed Differentiation */}
        <div className="lg:col-span-5 space-y-5">
          <div className="space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
              How ConceptVerse Differs
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Built with awareness of established leaders—PhET Interactive Simulations, Khan Academy, Brilliant, and Tinkercad—focused on closing the gap for ICSE learners.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] divide-y divide-slate-200 dark:divide-slate-800">
            {[
              {
                icon: Compass,
                title: 'ICSE-Aligned From Day One',
                desc: 'Unlike generic global simulation portals, formulas follow the New Cartesian Sign Convention, ICSE Bohr 2,8,8,2 rules, and Class 9–10 progression.',
              },
              {
                icon: FlaskConical,
                title: 'Predict → Experiment → Teach Back',
                desc: 'Combines PhET-inspired live simulations with pre-lab predictions, 3D formula flashcards, mistake notebooks, and calibrated rubric feedback.',
              },
              {
                icon: Cpu,
                title: 'Science Meets Robotics & AI',
                desc: 'Bridges textbook physics and chemistry directly into Python, logic gates, binary math, and virtual ESP32 sensor projects.',
              },
              {
                icon: ShieldCheck,
                title: 'Student Cloud Resume & Privacy',
                desc: 'Sign in with Google to pick up right where you left off across devices while keeping your personal notes and goals strictly private to your account.',
              },
            ].map((item) => (
              <div key={item.title} className="p-5 flex gap-4">
                <item.icon className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-950 dark:text-white">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOUNDER & CONTACT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] p-8 sm:p-10">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
              Founder & Student Builder · Academic Year 2026–27
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white">
              Created by Shreyas Chaturvedi
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Shreyas Chaturvedi is a Class 9 ICSE student at City Montessori School (CMS), Lucknow, India, with a deep passion for computers, HTML, CSS, Python, Arduino, ESP32, electronics, robotics, and artificial intelligence.
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              ConceptVerse was conceived with a clear goal: help school students truly see why scientific laws work rather than memorising equations—starting with ICSE Classes 9 and 10 and engineered to scale cleanly to future curricula.
            </p>
            <div className="pt-2 flex flex-wrap gap-6 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5"><Atom className="w-4 h-4 text-sky-500" /> Physics & Optics</span>
              <span className="inline-flex items-center gap-1.5"><Microscope className="w-4 h-4 text-emerald-500" /> Life Sciences</span>
              <span className="inline-flex items-center gap-1.5"><BookOpen className="w-4 h-4 text-violet-500" /> ICSE Humanities</span>
              <span className="inline-flex items-center gap-1.5"><Lightbulb className="w-4 h-4 text-amber-500" /> Arduino, ESP32 & AI</span>
            </div>
          </div>

          <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 pt-6 lg:pt-0 lg:pl-8 space-y-4">
            <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              Contact & Educator Feedback
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Have a lab idea, syllabus suggestion, or collaboration inquiry? Reach out directly via email below (email contact only).
            </p>
            <div className="flex items-center justify-between gap-2 bg-slate-100 dark:bg-slate-900 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
              <a
                href="mailto:shreyas.cms.lko@gmail.com"
                className="inline-flex items-center gap-2 font-mono text-xs text-sky-700 dark:text-sky-300 hover:underline truncate"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                shreyas.cms.lko@gmail.com
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:border-sky-500 transition-colors shrink-0 cursor-pointer"
              >
                {emailCopied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                {emailCopied ? 'Copied' : 'Copy'}
              </button>
            </div>
            {contactSubmitted ? (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200"
              >
                Thank you! Your message draft is ready—you can also email directly at{' '}
                <a href="mailto:shreyas.cms.lko@gmail.com" className="underline font-semibold">
                  shreyas.cms.lko@gmail.com
                </a>
                .
              </motion.div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setContactSubmitted(true);
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Your name or role (e.g., Science Teacher)"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Share a syllabus suggestion, virtual lab request, or feedback..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors cursor-pointer"
                >
                  Send Feedback Note
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
