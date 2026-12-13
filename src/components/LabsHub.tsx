import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Search } from 'lucide-react';
import { BiologyLabRenderer } from './labs/BiologyLabs';
import { ChemistryLabRenderer } from './labs/ChemistryLabs';
import { CsRoboticsLabRenderer } from './labs/CsRoboticsLabs';
import { MathLabRenderer } from './labs/MathLabs';
import { PhysicsLabRenderer } from './labs/PhysicsLabs';

export interface LabCatalogItem {
  id: string;
  title: string;
  discipline: 'Physics' | 'Chemistry' | 'Biology' | 'Mathematics' | 'CS & Robotics';
  level: string;
  summary: string;
}

export const LAB_CATALOG: LabCatalogItem[] = [
  // Physics (8)
  { id: 'phys-plane-mirror', title: 'Reflection in a Plane Mirror', discipline: 'Physics', level: 'Class 9 ICSE', summary: 'Live incident/reflected rays, normal, deviation, and virtual image distance.' },
  { id: 'phys-spherical-mirror', title: 'Spherical Mirrors (Concave & Convex)', discipline: 'Physics', level: 'Class 9–10 ICSE', summary: 'Principal axis, P, F, C ray tracing with Cartesian sign convention.' },
  { id: 'phys-refraction', title: 'Refraction & Snell’s Law', discipline: 'Physics', level: 'Class 10 ICSE', summary: 'Optical media bending, critical angle, and Total Internal Reflection.' },
  { id: 'phys-lens', title: 'Convex & Concave Thin Lenses', discipline: 'Physics', level: 'Class 10 ICSE', summary: 'Ray tracing, real vs virtual magnification, and Dioptre power.' },
  { id: 'phys-circuit', title: 'Electricity Circuit Lab', discipline: 'Physics', level: 'Class 10 ICSE', summary: 'Series & parallel resistors, open/closed switch, ammeter, power.' },
  { id: 'phys-calorimetry', title: 'Heat & Calorimetry Lab', discipline: 'Physics', level: 'Class 10 ICSE', summary: 'Principle of Mixtures equilibrium temperature across real metals & water.' },
  { id: 'phys-motion', title: 'Kinematics & Motion Graphs', discipline: 'Physics', level: 'Class 9 ICSE', summary: 'Animated trolley with live s–t and v–t slope/displacement plots.' },
  { id: 'phys-sound', title: 'Sound Wave & Acoustics Lab', discipline: 'Physics', level: 'Class 9–10 ICSE', summary: 'Oscilloscope waveform with frequency, amplitude, wavelength, and media speeds.' },
  // Chemistry (6)
  { id: 'chem-atom', title: 'Atomic Structure (Bohr Builder)', discipline: 'Chemistry', level: 'Class 9 ICSE', summary: 'Interactive protons, neutrons, electrons, 2,8,8,2 shells, and ion charge.' },
  { id: 'chem-periodic', title: 'Periodic Table & Trends Explorer', discipline: 'Chemistry', level: 'Class 10 ICSE', summary: 'Element cards with atomic radius and electronegativity trend bars.' },
  { id: 'chem-balance', title: 'Chemical Equation Balancer', discipline: 'Chemistry', level: 'Class 9–10 ICSE', summary: 'Conservation-of-atoms verifier across 6 core ICSE chemical equations.' },
  { id: 'chem-electrolysis', title: 'Electrolysis of Water & Brine', discipline: 'Chemistry', level: 'Class 10 ICSE', summary: 'Hoffman voltameter 2:1 H₂:O₂ ratio and conceptual brine cell with safety notes.' },
  { id: 'chem-separation', title: 'Separation & Chromatography Lab', discipline: 'Chemistry', level: 'Class 9 ICSE', summary: 'Filtration, distillation, crystallisation, and live Rf chromatogram.' },
  { id: 'chem-gas', title: 'Gas Laws Piston Lab', discipline: 'Chemistry', level: 'Class 9 ICSE', summary: 'Boyle’s, Charles’s, and Combined Gas Law in Kelvin with piston chamber.' },
  // Biology (5)
  { id: 'bio-cell', title: 'Plant & Animal Cell Explorer', discipline: 'Biology', level: 'Class 9 ICSE', summary: 'Selectable SVG organelles with plant vs animal structural differences.' },
  { id: 'bio-systems', title: 'Human Body Systems Explorer', discipline: 'Biology', level: 'Class 10 ICSE', summary: 'Double circulation, alveoli, nephron excretion, and reflex arc pathways.' },
  { id: 'bio-photosynthesis', title: 'Photosynthesis & Respiration Lab', discipline: 'Biology', level: 'Class 10 ICSE', summary: 'Light, CO₂, and enzyme-denaturation temperature limiting factor lab.' },
  { id: 'bio-skin', title: 'Human Skin & Thermoregulation', discipline: 'Biology', level: 'Class 9 ICSE', summary: 'Epidermis, dermis, capillaries, sweat & sebaceous glands in hot/cold modes.' },
  { id: 'bio-microscope', title: 'Compound Microscope Simulator', discipline: 'Biology', level: 'Class 9 ICSE', summary: 'Eyepiece × objective zoom and fine-focus inspection of prepared slides.' },
  // Mathematics (7)
  { id: 'math-coordinate', title: 'Coordinate Geometry Plotter', discipline: 'Mathematics', level: 'Class 9–10 ICSE', summary: 'Distance, midpoint, section formula, slope, and line equation.' },
  { id: 'math-geometry', title: 'Triangle Geometry & Heron’s Lab', discipline: 'Mathematics', level: 'Class 9–10 ICSE', summary: 'Dynamic SSS construction, inequality check, angles, and area.' },
  { id: 'math-graph', title: 'Linear & Quadratic Graph Plotter', discipline: 'Mathematics', level: 'Class 10 ICSE', summary: 'Parabola vertex, roots, y-intercept, and discriminant Δ explorer.' },
  { id: 'math-trig', title: 'Trigonometry Right-Triangle Lab', discipline: 'Mathematics', level: 'Class 9–10 ICSE', summary: 'Interactive θ triangle with live sin, cos, tan, and sin²θ+cos²θ=1.' },
  { id: 'math-mensuration', title: '2D & 3D Mensuration Lab', discipline: 'Mathematics', level: 'Class 10 ICSE', summary: 'Cone, cylinder, sphere, hemisphere, and cuboid CSA/TSA/Volume.' },
  { id: 'math-probability', title: 'Probability Trial Simulator', discipline: 'Mathematics', level: 'Class 10 ICSE', summary: 'Coin and dice multi-trial relative frequency vs theoretical probability.' },
  { id: 'math-stats', title: 'Statistics & Data Distribution Lab', discipline: 'Mathematics', level: 'Class 9–10 ICSE', summary: 'Custom dataset mean, median, mode, range, SD, and live chart.' },
  // CS & Robotics (5)
  { id: 'cs-python', title: 'Restricted Python Playground', discipline: 'CS & Robotics', level: 'Class 9–10 ICSE', summary: 'Safe browser-only educational Python interpreter with memory inspector.' },
  { id: 'cs-flowchart', title: 'Flowchart Builder & Simulator', discipline: 'CS & Robotics', level: 'Class 9 ICSE', summary: 'Compose Start/Input/Process/Decision/Output blocks and step-trace.' },
  { id: 'cs-logic', title: 'Digital Logic Gates Lab', discipline: 'CS & Robotics', level: 'Class 9–10 ICSE', summary: 'Interactive AND, OR, NOT, NAND, NOR, XOR, XNOR with truth tables.' },
  { id: 'cs-binary', title: 'Binary, Decimal & Hex Explorer', discipline: 'CS & Robotics', level: 'Class 9 ICSE', summary: '8-bit clickable switch bank and successive division-by-2 steps.' },
  { id: 'cs-arduino', title: 'Arduino & ESP32 Virtual Lab', discipline: 'CS & Robotics', level: 'Class 9–10 Maker', summary: 'Simulated HC-SR04, DHT11, LDR sensor logic with PWM & servo output.' },
];

interface LabsHubProps {
  activeLabId: string | null;
  onSelectLab: (labId: string | null) => void;
  visitedLabIds: string[];
  onRecordLabVisit: (labId: string) => void;
}

export function LabsHub({ activeLabId, onSelectLab, visitedLabIds, onRecordLabVisit }: LabsHubProps) {
  const [disciplineFilter, setDisciplineFilter] = useState<'All' | LabCatalogItem['discipline']>('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (activeLabId) {
      onRecordLabVisit(activeLabId);
    }
  }, [activeLabId, onRecordLabVisit]);

  const activeLab = LAB_CATALOG.find((l) => l.id === activeLabId);

  if (activeLab) {
    return (
      <motion.div
        key={activeLab.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectLab(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> All 31 Virtual Laboratories
          </button>

          <select
            aria-label="Quick switch laboratory"
            value={activeLab.id}
            onChange={(e) => onSelectLab(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322] text-slate-800 dark:text-slate-200 max-w-xs"
          >
            {LAB_CATALOG.map((l) => (
              <option key={l.id} value={l.id}>
                {l.discipline} — {l.title}
              </option>
            ))}
          </select>
        </div>

        {activeLab.discipline === 'Physics' && <PhysicsLabRenderer labId={activeLab.id} />}
        {activeLab.discipline === 'Chemistry' && <ChemistryLabRenderer labId={activeLab.id} />}
        {activeLab.discipline === 'Biology' && <BiologyLabRenderer labId={activeLab.id} />}
        {activeLab.discipline === 'Mathematics' && <MathLabRenderer labId={activeLab.id} />}
        {activeLab.discipline === 'CS & Robotics' && <CsRoboticsLabRenderer labId={activeLab.id} />}
      </motion.div>
    );
  }

  const filtered = LAB_CATALOG.filter((lab) => {
    if (disciplineFilter !== 'All' && lab.discipline !== disciplineFilter) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return lab.title.toLowerCase().includes(q) || lab.summary.toLowerCase().includes(q) || lab.discipline.toLowerCase().includes(q);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Interactive Virtual Laboratory Universe · {LAB_CATALOG.length} Deterministic Simulations
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white">
            Experiment First. Formula Second.
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Every lab includes Guided Mode with pre-experiment predictions, Exploration Mode, live readouts, governing formulas, and challenge questions.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search labs (e.g., Snell, Bohr, Python)..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322]"
          />
        </div>
      </div>

      {/* Discipline Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['All', 'Physics', 'Chemistry', 'Biology', 'Mathematics', 'CS & Robotics'] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDisciplineFilter(d)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              disciplineFilter === d
                ? 'bg-sky-600 text-white'
                : 'bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-sky-500/60'
            }`}
          >
            {d === 'All' ? `All Labs (${LAB_CATALOG.length})` : d}
          </button>
        ))}
      </div>

      {/* Lab Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((lab, idx) => {
          const visited = visitedLabIds.includes(lab.id);
          return (
            <motion.button
              key={lab.id}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: Math.min(idx * 0.02, 0.25) }}
              whileHover={{ y: -3 }}
              onClick={() => onSelectLab(lab.id)}
              className="group text-left p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] hover:border-sky-500/60 transition-colors flex flex-col justify-between space-y-4 cursor-pointer"
            >
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lab.discipline} · {lab.level} {visited ? '· Explored' : ''}
                </p>
                <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                  {lab.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{lab.summary}</p>
              </div>
              <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                Launch Virtual Lab →
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
