import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Search } from 'lucide-react';
import {
  CONCEPT_MAP_EDGES,
  CONCEPT_MAP_NODES,
  GLOSSARY_ENTRIES,
  LEARNING_PATHWAYS,
  WHY_ITEMS,
} from '../data/practiceAndDiscoveryData';
import { calculateCircuit, calculateRefraction } from '../engines/physicsEngine';
import { calculateQuadratic } from '../engines/mathEngine';

interface DiscoveryViewProps {
  onOpenLab: (labId: string) => void;
}

export function DiscoveryView({ onOpenLab }: DiscoveryViewProps) {
  const [section, setSection] = useState<'map' | 'glossary' | 'calculator' | 'why' | 'pathways'>('map');
  const [selectedNodeId, setSelectedNodeId] = useState(CONCEPT_MAP_NODES[1].id);
  const [glossaryQuery, setGlossaryQuery] = useState('');

  // Formula calculator states
  const [calcType, setCalcType] = useState<'ohm' | 'quadratic' | 'ci' | 'snell'>('ohm');
  const [ohmV, setOhmV] = useState(12);
  const [ohmR, setOhmR] = useState(4);
  const [qa, setQa] = useState(1);
  const [qb, setQb] = useState(-5);
  const [qc, setQc] = useState(6);
  const [ciP, setCiP] = useState(10000);
  const [ciR, setCiR] = useState(8);
  const [ciN, setCiN] = useState(3);
  const [snAngle, setSnAngle] = useState(30);
  const [snN1, setSnN1] = useState(1.0);
  const [snN2, setSnN2] = useState(1.5);

  const activeNode = CONCEPT_MAP_NODES.find((n) => n.id === selectedNodeId) ?? CONCEPT_MAP_NODES[0];
  const connectedEdges = CONCEPT_MAP_EDGES.filter((e) => e.from === activeNode.id || e.to === activeNode.id);

  const filteredGlossary = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    if (!q) return GLOSSARY_ENTRIES;
    return GLOSSARY_ENTRIES.filter(
      (g) => g.term.toLowerCase().includes(q) || g.definition.toLowerCase().includes(q) || g.subjectId.includes(q)
    );
  }, [glossaryQuery]);

  const ciAmount = Number((ciP * Math.pow(1 + ciR / 100, ciN)).toFixed(2));
  const ciInterest = Number((ciAmount - ciP).toFixed(2));
  const quadRes = calculateQuadratic(qa, qb, qc);
  const ohmRes = calculateCircuit('series', ohmV, ohmR, 0.0001, true);
  const snellRes = calculateRefraction(snAngle, snN1, snN2);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-sky-600 dark:text-sky-400">
            Cross-Subject Discovery & Reference Tools
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white">
            Connect Ideas Across Subjects
          </h1>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 overflow-x-auto">
          {([
            ['map', 'Concept Map'],
            ['glossary', 'Glossary'],
            ['calculator', 'Formula Calculator'],
            ['why', 'Why Does This Happen?'],
            ['pathways', 'Learning Pathways'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors ${
                section === id
                  ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* CONCEPT MAP */}
      {section === 'map' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101D]">
            <svg viewBox="0 0 600 380" className="w-full h-auto" role="img" aria-label="Interactive cross-subject concept map">
              {CONCEPT_MAP_EDGES.map((edge) => {
                const from = CONCEPT_MAP_NODES.find((n) => n.id === edge.from)!;
                const to = CONCEPT_MAP_NODES.find((n) => n.id === edge.to)!;
                const highlighted = edge.from === activeNode.id || edge.to === activeNode.id;
                return (
                  <line
                    key={`${edge.from}-${edge.to}`}
                    x1={from.x * 6}
                    y1={from.y * 3.6}
                    x2={to.x * 6}
                    y2={to.y * 3.6}
                    stroke={highlighted ? '#38bdf8' : '#334155'}
                    strokeWidth={highlighted ? 2.8 : 1.3}
                    strokeDasharray={highlighted ? undefined : '4 4'}
                  />
                );
              })}

              {CONCEPT_MAP_NODES.map((node) => {
                const active = node.id === activeNode.id;
                const nx = node.x * 6;
                const ny = node.y * 3.6;
                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedNodeId(node.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={nx - 66}
                      y={ny - 20}
                      width="132"
                      height="40"
                      rx="10"
                      fill={active ? '#0284c7' : '#0f172a'}
                      stroke={active ? '#bae6fd' : '#475569'}
                      strokeWidth={active ? 2.5 : 1.5}
                    />
                    <text x={nx} y={ny + 4} textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="600">
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="lg:col-span-4 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4">
            <p className="text-xs font-mono text-sky-600 dark:text-sky-400 uppercase">{activeNode.subjectId.replace('_', ' ')}</p>
            <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">{activeNode.label}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{activeNode.summary}</p>
            <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-900 dark:text-white">Connected Ideas</p>
              {connectedEdges.map((e) => {
                const otherId = e.from === activeNode.id ? e.to : e.from;
                const other = CONCEPT_MAP_NODES.find((n) => n.id === otherId)!;
                return (
                  <button
                    key={`${e.from}-${e.to}`}
                    type="button"
                    onClick={() => setSelectedNodeId(other.id)}
                    className="w-full text-left p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-sky-500 text-xs"
                  >
                    <p className="font-semibold text-slate-900 dark:text-white">{other.label}</p>
                    <p className="text-slate-500 mt-0.5">{e.relationship}</p>
                  </button>
                );
              })}
            </div>
            {activeNode.linkedLabId && (
              <button
                type="button"
                onClick={() => onOpenLab(activeNode.linkedLabId!)}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white"
              >
                Explore in Virtual Lab <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* GLOSSARY */}
      {section === 'glossary' && (
        <div className="space-y-5">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
              placeholder="Search science, math, or robotics term..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1322]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredGlossary.map((g) => (
              <div key={g.id} className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-2">
                <p className="text-xs text-slate-500">{g.level} · {g.subjectId.replace('_', ' ')}</p>
                <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">{g.term}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{g.definition}</p>
                {g.formulaOrSymbol && (
                  <p className="font-mono text-xs text-sky-600 dark:text-sky-400 pt-1">{g.formulaOrSymbol}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FORMULA CALCULATOR */}
      {section === 'calculator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-2">
            {([
              ['ohm', 'Ohm’s Law & Electrical Power'],
              ['quadratic', 'Quadratic Roots & Discriminant'],
              ['ci', 'Compound Interest (ICSE Commercial)'],
              ['snell', 'Snell’s Law Refraction'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setCalcType(id)}
                className={`w-full text-left px-4 py-3 text-sm font-medium rounded-xl border flex items-center gap-2.5 ${
                  calcType === id
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] text-slate-700 dark:text-slate-300'
                }`}
              >
                <Calculator className="w-4 h-4 shrink-0" /> {label}
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-5">
            {calcType === 'ohm' && (
              <>
                <h2 className="font-display text-xl font-semibold">Ohm’s Law: I = V / R & Power P = V × I</h2>
                <div className="grid grid-cols-2 gap-4">
                  <label className="text-xs space-y-1">
                    <span>Voltage V (Volts)</span>
                    <input type="number" value={ohmV} onChange={(e) => setOhmV(Number(e.target.value))} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
                  </label>
                  <label className="text-xs space-y-1">
                    <span>Resistance R (Ohms)</span>
                    <input type="number" min={1} value={ohmR} onChange={(e) => setOhmR(Math.max(1, Number(e.target.value)))} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
                  </label>
                </div>
                <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-900 font-mono text-sm space-y-1">
                  <p>Current I = {ohmV} / {ohmR} = <strong>{(ohmV / Math.max(1, ohmR)).toFixed(3)} A</strong></p>
                  <p>Power P = V × I = <strong>{ohmRes.totalPowerW} W</strong></p>
                </div>
              </>
            )}

            {calcType === 'quadratic' && (
              <>
                <h2 className="font-display text-xl font-semibold">Quadratic Solver: ax² + bx + c = 0</h2>
                <div className="grid grid-cols-3 gap-3">
                  <label className="text-xs space-y-1"><span>a</span><input type="number" value={qa} onChange={(e) => setQa(Number(e.target.value))} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" /></label>
                  <label className="text-xs space-y-1"><span>b</span><input type="number" value={qb} onChange={(e) => setQb(Number(e.target.value))} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" /></label>
                  <label className="text-xs space-y-1"><span>c</span><input type="number" value={qc} onChange={(e) => setQc(Number(e.target.value))} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" /></label>
                </div>
                <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-900 font-mono text-sm space-y-1">
                  <p>Discriminant Δ = {quadRes.discriminant} ({quadRes.natureOfRoots})</p>
                  <p>Real Roots: <strong>{quadRes.roots.length ? quadRes.roots.join(', ') : 'No real roots'}</strong></p>
                </div>
              </>
            )}

            {calcType === 'ci' && (
              <>
                <h2 className="font-display text-xl font-semibold">Compound Interest: A = P(1 + r/100)ⁿ</h2>
                <div className="grid grid-cols-3 gap-3">
                  <label className="text-xs space-y-1"><span>Principal (P)</span><input type="number" value={ciP} onChange={(e) => setCiP(Number(e.target.value))} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" /></label>
                  <label className="text-xs space-y-1"><span>Rate % (r)</span><input type="number" value={ciR} onChange={(e) => setCiR(Number(e.target.value))} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" /></label>
                  <label className="text-xs space-y-1"><span>Years (n)</span><input type="number" value={ciN} onChange={(e) => setCiN(Number(e.target.value))} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" /></label>
                </div>
                <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-900 font-mono text-sm space-y-1">
                  <p>Total Amount A = <strong>{ciAmount.toLocaleString()}</strong></p>
                  <p>Compound Interest CI = A − P = <strong>{ciInterest.toLocaleString()}</strong></p>
                </div>
              </>
            )}

            {calcType === 'snell' && (
              <>
                <h2 className="font-display text-xl font-semibold">Snell’s Law: n₁ sin i = n₂ sin r</h2>
                <div className="grid grid-cols-3 gap-3">
                  <label className="text-xs space-y-1"><span>Angle i (°)</span><input type="number" value={snAngle} onChange={(e) => setSnAngle(Number(e.target.value))} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" /></label>
                  <label className="text-xs space-y-1"><span>Index n₁</span><input type="number" step="0.05" value={snN1} onChange={(e) => setSnN1(Number(e.target.value))} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" /></label>
                  <label className="text-xs space-y-1"><span>Index n₂</span><input type="number" step="0.05" value={snN2} onChange={(e) => setSnN2(Number(e.target.value))} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" /></label>
                </div>
                <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-900 font-mono text-sm space-y-1">
                  <p>
                    {snellRes.isTotalInternalReflection
                      ? `Total Internal Reflection! (Exceeds θc = ${snellRes.criticalAngleDeg}°)`
                      : `Refracted Angle r = ${snellRes.refractedAngleDeg}° · Deviation = ${snellRes.deviationDeg}°`}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* WHY DOES THIS HAPPEN */}
      {section === 'why' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {WHY_ITEMS.map((item) => (
            <div key={item.id} className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-3">
              <p className="text-xs text-sky-600 dark:text-sky-400 capitalize">{item.subjectId.replace('_', ' ')}</p>
              <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">{item.question}</h3>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{item.shortAnswer}</p>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.scienceBreakdown}</p>
              {item.linkedLabId && (
                <button
                  type="button"
                  onClick={() => onOpenLab(item.linkedLabId!)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline pt-1"
                >
                  Verify in Virtual Lab <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* LEARNING PATHWAYS */}
      {section === 'pathways' && (
        <div className="space-y-6">
          {LEARNING_PATHWAYS.map((path) => (
            <div key={path.id} className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1322] space-y-4">
              <div>
                <p className="text-xs text-slate-500">{path.targetClass} · {path.durationLabel}</p>
                <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white mt-0.5">{path.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{path.summary}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {path.steps.map((step, i) => (
                  <div key={step.title} className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2 flex flex-col justify-between">
                    <div className="space-y-1">
                      <p className="text-[11px] font-mono text-sky-600 dark:text-sky-400">Stage 0{i + 1} · {step.kind}</p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{step.title}</p>
                      <p className="text-xs text-slate-500">{step.checkpoint}</p>
                    </div>
                    {step.labId && (
                      <button
                        type="button"
                        onClick={() => onOpenLab(step.labId!)}
                        className="text-left text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline pt-2"
                      >
                        Start Stage →
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
