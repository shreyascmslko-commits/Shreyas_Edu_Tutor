import React, { useState } from 'react';
import {
  calculateBohrAtom,
  calculateChromatographyRf,
  calculateElectrolysis,
  calculateGasLaw,
  CHEMICAL_EQUATIONS,
  PERIODIC_ELEMENTS,
  verifyEquationBalance,
} from '../../engines/chemistryEngine';
import { LabFrame, LabeledSlider, ReadoutBox } from './LabFrame';

export function ChemistryLabRenderer({ labId }: { labId: string }) {
  switch (labId) {
    case 'chem-atom':
      return <AtomicStructureLab />;
    case 'chem-periodic':
      return <PeriodicTableLab />;
    case 'chem-balance':
      return <EquationBalancerLab />;
    case 'chem-electrolysis':
      return <ElectrolysisLab />;
    case 'chem-separation':
      return <SeparationLab />;
    case 'chem-gas':
      return <GasLawsLab />;
    default:
      return <AtomicStructureLab />;
  }
}

function AtomicStructureLab() {
  const [protons, setProtons] = useState(11);
  const [neutrons, setNeutrons] = useState(12);
  const [electrons, setElectrons] = useState(11);
  const atom = calculateBohrAtom(protons, neutrons, electrons);

  const cx = 240;
  const cy = 135;
  const radii = [38, 65, 92, 118];

  return (
    <LabFrame
      title="Atomic Structure & Bohr Shell Builder"
      discipline="Chemistry · Atomic Theory"
      level="Class 9 ICSE"
      objectives={[
        'Distinguish atomic number (Z = protons) from mass number (A = protons + neutrons).',
        'Build neutral atoms, cations, and anions using the ICSE 2, 8, 8, 2 Bohr shell model.',
      ]}
      theory="An element’s identity depends strictly on its proton count Z. Changing neutrons forms isotopes; changing electrons forms positively charged cations or negatively charged anions."
      formula="A = Z + N  |  Charge = p − e"
      apparatus={['Subatomic Particle Controls', 'Bohr Concentric Shell Model (Z = 1–20)']}
      guidedSteps={[
        'Start with Sodium (11p, 12n, 11e) showing 2, 8, 1 configuration.',
        'Reduce electrons to 10 to form Na⁺ ion (2, 8) with a stable neon octet.',
        'Set 17p, 18n, 18e to build the Chloride anion Cl⁻ (2, 8, 8).',
      ]}
      predictionPrompt="If a neutral Magnesium atom (12p, 12e) loses 2 valence electrons, what charge does the resulting ion carry?"
      predictionOptions={['+2 (Mg²⁺ cation)', '−2 (Mg²⁻ anion)', '0 (Neutral)']}
      predictionAnswerIndex={0}
      predictionFeedback="Losing 2 negatively charged electrons leaves 12 protons and 10 electrons → net charge +2 (Mg²⁺)."
      observationText={`${atom.elementName} (${atom.symbol}) · ${atom.ionType} with charge ${atom.chargeLabel}. Shell distribution (K, L, M, N): ${atom.shells.join(', ') || '0'}. ${atom.modelNote}`}
      conclusionText="Atoms tend to gain, lose, or share valence electrons to attain a stable duplet (2) or octet (8) in their outermost shell."
      challenge={{
        question: 'An atom has 8 protons, 8 neutrons, and 10 electrons. Identify the species.',
        options: ['Oxide ion (O²⁻)', 'Neon atom (Ne)', 'Oxygen atom (O)', 'O²⁺ cation'],
        correctIndex: 0,
        explanation: 'Z = 8 is always Oxygen; charge = 8 − 10 = −2, forming O²⁻.',
      }}
      onReset={() => {
        setProtons(11);
        setNeutrons(12);
        setElectrons(11);
      }}
      stage={
        <svg viewBox="0 0 480 270" className="w-full h-auto" role="img" aria-label="Bohr atomic shell diagram">
          {/* Shells */}
          {atom.shells.map((count, sIdx) => {
            const r = radii[sIdx];
            return (
              <g key={sIdx}>
                <circle cx={cx} cy={cy} r={r} fill="none" stroke="#334155" strokeWidth="1.5" strokeDasharray="3 3" />
                {Array.from({ length: count }).map((_, eIdx) => {
                  const theta = (eIdx / count) * Math.PI * 2 - Math.PI / 2;
                  const ex = cx + Math.cos(theta) * r;
                  const ey = cy + Math.sin(theta) * r;
                  return <circle key={eIdx} cx={ex} cy={ey} r="5.5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.2" />;
                })}
              </g>
            );
          })}
          {/* Nucleus */}
          <circle cx={cx} cy={cy} r="20" fill="#6366f1" stroke="#c7d2fe" strokeWidth="2" />
          <text x={cx} y={cy + 5} textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="bold" fontFamily="monospace">
            {atom.symbol}
          </text>
          <text x="16" y="24" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            {atom.elementName} · Z={atom.atomicNumber} · A={atom.massNumber}
          </text>
          <text x="16" y="256" fill="#38bdf8" fontSize="11" fontFamily="monospace">
            Config: {atom.shells.join(', ') || 'None'} (Simplified Bohr Model)
          </text>
        </svg>
      }
      controls={
        <div className="space-y-4">
          <LabeledSlider id="atom-p" label="Protons (Z)" value={protons} unit="p⁺" min={1} max={20} onChange={(v) => { setProtons(v); setNeutrons(v); setElectrons(v); }} />
          <LabeledSlider id="atom-n" label="Neutrons (N)" value={neutrons} unit="n⁰" min={0} max={22} onChange={setNeutrons} />
          <LabeledSlider id="atom-e" label="Electrons (e⁻)" value={electrons} unit="e⁻" min={0} max={20} onChange={setElectrons} />
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Element" value={`${atom.symbol} (${atom.elementName})`} />
          <ReadoutBox label="Mass Number (A)" value={atom.massNumber} unit="u" />
          <ReadoutBox label="Net Charge" value={atom.chargeLabel} />
          <ReadoutBox label="Shells / Valency" value={`${atom.shells.join(',')} · v=${atom.valency}`} />
        </>
      }
    />
  );
}

function PeriodicTableLab() {
  const [selectedZ, setSelectedZ] = useState(17);
  const [trend, setTrend] = useState<'radius' | 'en'>('radius');
  const el = PERIODIC_ELEMENTS.find((item) => item.z === selectedZ) ?? PERIODIC_ELEMENTS[0];

  return (
    <LabFrame
      title="Interactive Periodic Table & Trends Explorer"
      discipline="Chemistry · Periodicity"
      level="Class 10 ICSE"
      objectives={[
        'Inspect atomic number, valency, group, period, and ICSE reactivity notes.',
        'Visualise periodic trends in atomic radius and electronegativity across periods and down groups.',
      ]}
      theory="Properties of elements are periodic functions of their atomic numbers. Moving left to right across a period decreases atomic size and raises electronegativity; moving down a group adds shells and increases atomic radius."
      formula="Modern Periodic Law: Properties = f(Z)"
      apparatus={['Interactive ICSE Element Matrix', 'Trend Comparator']}
      guidedSteps={[
        'Compare Lithium (Z=3), Sodium (Z=11), and Potassium (Z=19) in Group 1 to see atomic radius grow down the group.',
        'Compare Sodium (Z=11) to Chlorine (Z=17) across Period 3 to see radius shrink from 190 pm to 79 pm.',
      ]}
      predictionPrompt="Which element in Period 2 has the highest electronegativity?"
      predictionOptions={['Fluorine (F, 3.98)', 'Lithium (Li, 0.98)', 'Neon (Ne)']}
      predictionAnswerIndex={0}
      predictionFeedback="Fluorine is the most electronegative element (3.98) due to its small atomic radius and strong effective nuclear pull on valence electrons."
      observationText={`${el.name} (${el.symbol}, Z = ${el.z}) sits in Group ${el.group}, Period ${el.period} (${el.category}). Atomic radius: ${el.atomicRadiusPm} pm, Electronegativity: ${el.electronegativity ?? 'Inert (Noble Gas)'}. ${el.icseNote}`}
      conclusionText="Group number reveals valence electrons (for main groups), while Period number directly equals the number of occupied electron shells."
      challenge={{
        question: 'Going from left to right across Period 3 (Na → Cl), what happens to atomic radius?',
        options: ['Decreases steadily', 'Increases steadily', 'Stays identical', 'Drops to zero'],
        correctIndex: 0,
        explanation: 'Nuclear charge increases while electrons enter the same 3rd shell, pulling the electron cloud tighter.',
      }}
      onReset={() => {
        setSelectedZ(17);
        setTrend('radius');
      }}
      stage={
        <div className="space-y-4">
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {PERIODIC_ELEMENTS.map((item) => {
              const active = item.z === selectedZ;
              const barPct = trend === 'radius'
                ? Math.round((item.atomicRadiusPm / 245) * 100)
                : Math.round(((item.electronegativity ?? 0) / 4.0) * 100);
              return (
                <button
                  key={item.z}
                  type="button"
                  onClick={() => setSelectedZ(item.z)}
                  className={`p-2.5 rounded-lg border text-left transition-colors ${
                    active
                      ? 'border-sky-500 bg-sky-500/15'
                      : 'border-slate-200 dark:border-slate-800 hover:border-sky-500/50 bg-slate-50 dark:bg-slate-900/60'
                  }`}
                >
                  <div className="flex justify-between text-[10px] font-mono text-slate-500">
                    <span>{item.z}</span>
                    <span>G{item.group}</span>
                  </div>
                  <p className="font-display text-lg font-bold text-slate-950 dark:text-white leading-tight">{item.symbol}</p>
                  <p className="text-[10px] text-slate-500 truncate">{item.name}</p>
                  <div className="h-1 mt-1.5 rounded bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full bg-sky-500" style={{ width: `${barPct}%` }} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="flex gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setTrend('radius')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md ${trend === 'radius' ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white' : 'text-slate-500'}`}
            >
              Atomic Radius
            </button>
            <button
              type="button"
              onClick={() => setTrend('en')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md ${trend === 'en' ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white' : 'text-slate-500'}`}
            >
              Electronegativity
            </button>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Click any element tile on the left to inspect its ICSE properties and see the scaled trend bar update across all 24 key elements.
          </p>
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Selected Element" value={`${el.symbol} (Z=${el.z})`} />
          <ReadoutBox label="Group / Period" value={`G${el.group} · P${el.period}`} />
          <ReadoutBox label="Valency" value={el.valency} />
          <ReadoutBox label="Atomic Radius" value={el.atomicRadiusPm} unit="pm" />
        </>
      }
    />
  );
}

function EquationBalancerLab() {
  const [eqIndex, setEqIndex] = useState(0);
  const challengeEq = CHEMICAL_EQUATIONS[eqIndex];
  const totalTerms = challengeEq.reactants.length + challengeEq.products.length;
  const [coeffs, setCoeffs] = useState<number[]>(() => Array(totalTerms).fill(1));
  const [showHint, setShowHint] = useState(false);

  const selectEq = (idx: number) => {
    setEqIndex(idx);
    const next = CHEMICAL_EQUATIONS[idx];
    setCoeffs(Array(next.reactants.length + next.products.length).fill(1));
    setShowHint(false);
  };

  const verification = verifyEquationBalance(challengeEq, coeffs);
  const elements = Array.from(new Set([...Object.keys(verification.leftCounts), ...Object.keys(verification.rightCounts)]));

  return (
    <LabFrame
      title="Chemical Equation Balancer"
      discipline="Chemistry · Stoichiometry"
      level="Class 9 & 10 ICSE"
      objectives={[
        'Conserve every element’s atom count across reactants and products.',
        'Express balanced equations in lowest whole-number stoichiometric ratios.',
      ]}
      theory="By the Law of Conservation of Mass, atoms are neither created nor destroyed in a chemical reaction. Adjust only front coefficients—never change formula subscripts."
      formula="Σ Atoms (Reactants) = Σ Atoms (Products)"
      apparatus={['Interactive Coefficient Steppers', 'Atom Balance Scale']}
      guidedSteps={[
        'Start with "Formation of Water" and adjust coefficients until Left H = Right H and Left O = Right O.',
        'Try "Haber Process" and "Acid-Base Neutralisation" without clicking Reveal Hint.',
      ]}
      predictionPrompt="In N₂ + 3H₂ → 2NH₃, how many total Hydrogen atoms are on each side?"
      predictionOptions={['6 Hydrogen atoms', '3 Hydrogen atoms', '2 Hydrogen atoms']}
      predictionAnswerIndex={0}
      predictionFeedback="3 × H₂ = 6 H atoms on the left, matching 2 × NH₃ = 6 H atoms on the right."
      observationText={
        verification.isBalanced
          ? verification.isLowestRatio
            ? `Balanced in lowest whole-number ratio! ${challengeEq.explanation}`
            : 'Atoms are balanced, though you can divide all coefficients by a common factor to simplify to lowest terms.'
          : `Unbalanced elements: ${verification.unbalancedElements.join(', ')}. Adjust coefficients so each element matches on both sides.`
      }
      conclusionText="Balancing equations verifies conservation of mass and gives exact molar ratios for stoichiometry."
      challenge={{
        question: 'What are the lowest whole-number coefficients for ___ CH₄ + ___ O₂ → ___ CO₂ + ___ H₂O?',
        options: ['1, 2, 1, 2', '1, 1, 1, 2', '2, 2, 2, 4', '1, 3, 1, 2'],
        correctIndex: 0,
        explanation: '1 CH₄ + 2 O₂ → 1 CO₂ + 2 H₂O balances C (1=1), H (4=4), and O (4=4).',
      }}
      onReset={() => selectEq(eqIndex)}
      stage={
        <div className="space-y-6 py-2">
          <div className="flex flex-wrap items-center justify-center gap-3 p-4 rounded-xl bg-slate-100 dark:bg-slate-900">
            {challengeEq.reactants.map((r, i) => (
              <React.Fragment key={`r-${r.formula}`}>
                {i > 0 && <span className="font-mono text-lg text-slate-400">+</span>}
                <div className="flex items-center gap-1.5 bg-white dark:bg-[#0D1322] border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2">
                  <button
                    type="button"
                    aria-label={`Decrease ${r.formula}`}
                    onClick={() => setCoeffs((prev) => prev.map((c, idx) => (idx === i ? Math.max(1, c - 1) : c)))}
                    className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-800 text-xs font-bold"
                  >
                    −
                  </button>
                  <span className="font-mono text-base font-bold text-sky-600 dark:text-sky-400 w-5 text-center">
                    {coeffs[i]}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase ${r.formula}`}
                    onClick={() => setCoeffs((prev) => prev.map((c, idx) => (idx === i ? Math.min(8, c + 1) : c)))}
                    className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-800 text-xs font-bold"
                  >
                    +
                  </button>
                  <span className="font-mono text-base font-semibold text-slate-900 dark:text-white ml-1">{r.formula}</span>
                </div>
              </React.Fragment>
            ))}

            <span className="font-mono text-xl font-bold text-slate-500 mx-1">→</span>

            {challengeEq.products.map((p, i) => {
              const globalIdx = challengeEq.reactants.length + i;
              return (
                <React.Fragment key={`p-${p.formula}`}>
                  {i > 0 && <span className="font-mono text-lg text-slate-400">+</span>}
                  <div className="flex items-center gap-1.5 bg-white dark:bg-[#0D1322] border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-2">
                    <button
                      type="button"
                      aria-label={`Decrease ${p.formula}`}
                      onClick={() => setCoeffs((prev) => prev.map((c, idx) => (idx === globalIdx ? Math.max(1, c - 1) : c)))}
                      className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-800 text-xs font-bold"
                    >
                      −
                    </button>
                    <span className="font-mono text-base font-bold text-emerald-600 dark:text-emerald-400 w-5 text-center">
                      {coeffs[globalIdx]}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${p.formula}`}
                      onClick={() => setCoeffs((prev) => prev.map((c, idx) => (idx === globalIdx ? Math.min(8, c + 1) : c)))}
                      className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-800 text-xs font-bold"
                    >
                      +
                    </button>
                    <span className="font-mono text-base font-semibold text-slate-900 dark:text-white ml-1">{p.formula}</span>
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          {/* Atom Count Table */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {elements.map((el) => {
              const l = verification.leftCounts[el] ?? 0;
              const r = verification.rightCounts[el] ?? 0;
              const ok = l === r;
              return (
                <div
                  key={el}
                  className={`p-3 rounded-lg border text-center ${
                    ok
                      ? 'border-emerald-500/40 bg-emerald-50/50 dark:bg-emerald-950/20'
                      : 'border-amber-500/40 bg-amber-50/50 dark:bg-amber-950/20'
                  }`}
                >
                  <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">{el}</p>
                  <p className="font-mono text-xs text-slate-600 dark:text-slate-300 mt-1">
                    Left: {l} | Right: {r}
                  </p>
                  <p className={`text-[11px] font-semibold mt-0.5 ${ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                    {ok ? 'Balanced' : 'Unbalanced'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      }
      controls={
        <div className="space-y-3">
          <p className="text-xs font-medium text-slate-700 dark:text-slate-300">Select ICSE Reaction</p>
          <div className="space-y-1.5">
            {CHEMICAL_EQUATIONS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectEq(idx)}
                className={`w-full text-left px-3 py-2 text-xs rounded-lg border transition-colors ${
                  idx === eqIndex
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200 font-semibold'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {item.title} · {item.category}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="w-full py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700"
          >
            {showHint ? 'Hide Solution Explanation' : 'Show Stepwise Hint'}
          </button>
          {showHint && <p className="text-xs text-slate-600 dark:text-slate-400">{challengeEq.explanation}</p>}
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Status" value={verification.isBalanced ? 'Balanced' : 'Adjusting'} />
          <ReadoutBox label="Lowest Ratio" value={verification.isLowestRatio ? 'Yes' : 'No'} />
          <ReadoutBox label="Reaction Type" value={challengeEq.category} />
          <ReadoutBox label="Elements Tracked" value={elements.length} />
        </>
      }
    />
  );
}

function ElectrolysisLab() {
  const [electrolyte, setElectrolyte] = useState<'acidified_water' | 'brine'>('acidified_water');
  const [voltage, setVoltage] = useState(6);
  const [duration, setDuration] = useState(10);
  const res = calculateElectrolysis(electrolyte, voltage, duration);

  const cathFill = Math.min(120, res.cathodeVolumeMl * 1.1);
  const anodeFill = Math.min(120, res.anodeVolumeMl * 1.1);

  return (
    <LabFrame
      title="Electrolysis of Water & Aqueous Brine"
      discipline="Chemistry · Electrochemistry"
      level="Class 10 ICSE"
      objectives={[
        'Verify the exact 2 : 1 Hydrogen-to-Oxygen volume ratio in electrolysis of acidified water.',
        'Compare selective ion discharge in acidified water vs aqueous NaCl (brine) safely.',
      ]}
      theory="Direct electric current forces cations toward the negative cathode (Reduction) and anions toward the positive anode (Oxidation). Conceptual simulation only—never attempt chlorine electrolysis at home."
      formula={electrolyte === 'acidified_water' ? '2H₂O → 2H₂(cathode) + O₂(anode)' : '2NaCl + 2H₂O → 2NaOH + H₂ + Cl₂'}
      apparatus={['Hoffman Voltameter', 'Inert Platinum Electrodes', 'Variable DC Power Supply']}
      guidedSteps={[
        'Set DC voltage below 1.5 V and notice electrolysis cannot begin until decomposition potential is reached.',
        'Raise voltage to 6 V in Acidified Water and verify Cathode H₂ volume is always exactly 2× Anode O₂ volume.',
        'Switch to Aqueous Brine (Conceptual) and review the Cl⁻ discharge and safety warning.',
      ]}
      predictionPrompt="Which gas collects in LARGER volume during electrolysis of acidified water, and at which electrode?"
      predictionOptions={['Hydrogen at Cathode (−)', 'Oxygen at Cathode (−)', 'Hydrogen at Anode (+)']}
      predictionAnswerIndex={0}
      predictionFeedback="2 volumes of H₂ form at the negative cathode for every 1 volume of O₂ at the positive anode."
      observationText={`${res.isActive ? 'Electrolysis ACTIVE.' : 'Voltage below decomposition threshold.'} Cathode (−): ${res.cathodeHalfEquation}. Anode (+): ${res.anodeHalfEquation}. ${res.remainingSolutionNote}`}
      conclusionText="Gas ratios directly mirror balanced chemical stoichiometry (Avogadro’s Law: equal volumes of gases under identical conditions contain equal numbers of molecules)."
      challenge={{
        question: 'Why is a small amount of dilute sulphuric acid added to water during Hoffman voltameter electrolysis?',
        options: ['To provide mobile ions and increase electrical conductivity', 'To produce chlorine gas', 'To cool the electrodes', 'To react with platinum'],
        correctIndex: 0,
        explanation: 'Pure water is a poor conductor; dilute H₂SO₄ catalyses ionisation without altering the 2:1 H₂:O₂ gas products.',
      }}
      onReset={() => {
        setElectrolyte('acidified_water');
        setVoltage(6);
        setDuration(10);
      }}
      stage={
        <svg viewBox="0 0 520 265" className="w-full h-auto" role="img" aria-label="Electrolysis Hoffman voltameter apparatus">
          {/* Beaker / Voltameter tubes */}
          <rect x="115" y="35" width="75" height="175" rx="8" fill="rgba(56,189,248,0.12)" stroke="#94a3b8" strokeWidth="2" />
          <rect x="330" y="35" width="75" height="175" rx="8" fill="rgba(56,189,248,0.12)" stroke="#94a3b8" strokeWidth="2" />
          <rect x="190" y="175" width="140" height="24" fill="rgba(56,189,248,0.18)" stroke="#94a3b8" strokeWidth="1.5" />

          {/* Collected Gas Pockets at Top */}
          <rect x="117" y="37" width="71" height={cathFill} rx="6" fill="rgba(250, 204, 21, 0.28)" />
          <rect x="332" y="37" width="71" height={anodeFill} rx="6" fill={electrolyte === 'brine' ? 'rgba(132, 204, 22, 0.32)' : 'rgba(244, 63, 94, 0.26)'} />

          {/* Electrodes */}
          <rect x="148" y="165" width="9" height="42" fill="#e2e8f0" />
          <rect x="363" y="165" width="9" height="42" fill="#e2e8f0" />

          {/* Labels */}
          <text x="152" y="26" textAnchor="middle" fill="#facc15" fontSize="11" fontFamily="monospace">
            Cathode (−): {res.cathodeVolumeMl} mL
          </text>
          <text x="367" y="26" textAnchor="middle" fill="#38bdf8" fontSize="11" fontFamily="monospace">
            Anode (+): {res.anodeVolumeMl} mL
          </text>
          <text x="152" y="232" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">{res.cathodeGas}</text>
          <text x="367" y="232" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">{res.anodeGas}</text>
          <text x="260" y="255" textAnchor="middle" fill="#38bdf8" fontSize="11" fontFamily="monospace">
            DC Supply: {res.voltageV} V · Ratio {res.volumeRatio}
          </text>
        </svg>
      }
      controls={
        <div className="space-y-4">
          <div className="flex gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setElectrolyte('acidified_water')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md ${electrolyte === 'acidified_water' ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white' : 'text-slate-500'}`}
            >
              Acidified Water
            </button>
            <button
              type="button"
              onClick={() => setElectrolyte('brine')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md ${electrolyte === 'brine' ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white' : 'text-slate-500'}`}
            >
              Brine (Conceptual)
            </button>
          </div>
          <LabeledSlider id="el-v" label="DC Battery Voltage" value={voltage} unit="V" min={0} max={12} step={0.5} onChange={setVoltage} />
          <LabeledSlider id="el-t" label="Run Duration" value={duration} unit="min" min={1} max={20} onChange={setDuration} />
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Cathode Gas" value={res.cathodeVolumeMl} unit="mL" />
          <ReadoutBox label="Anode Gas" value={res.anodeVolumeMl} unit="mL" />
          <ReadoutBox label="Volume Ratio" value={res.volumeRatio.split(' ')[0] + ' : ' + res.volumeRatio.split(' ')[2]} />
          <ReadoutBox label="Cell State" value={res.isActive ? 'Active' : 'Below V_min'} />
        </>
      }
    />
  );
}

function SeparationLab() {
  const [method, setMethod] = useState<'filtration' | 'distillation' | 'chromatography' | 'crystallisation'>('chromatography');
  const [soluteCm, setSoluteCm] = useState(5.4);
  const [solventCm, setSolventCm] = useState(8.0);
  const rf = calculateChromatographyRf(soluteCm, solventCm);

  const methodInfo = {
    filtration: {
      mixture: 'Sand + Water (insoluble solid in liquid)',
      principle: 'Difference in particle size: filter paper pores trap sand residue while clear filtrate passes through.',
      steps: ['Pour suspension steadily down a glass rod into fluted filter paper.', 'Collect clear liquid filtrate in beaker; sand remains as residue.'],
    },
    distillation: {
      mixture: 'Pure Water from Salt Solution (miscible liquid + dissolved solid)',
      principle: 'Difference in boiling points: water vaporises at 100°C, cools in Liebig condenser, and collects as pure distillate.',
      steps: ['Heat solution gently in distillation flask with boiling chips.', 'Vapour passes through cold-water condenser and drips as pure distillate.'],
    },
    crystallisation: {
      mixture: 'Copper(II) Sulphate Crystals from Aqueous Solution',
      principle: 'Solubility drops as a hot saturated solution cools slowly, letting pure geometric crystals form.',
      steps: ['Heat solution gently to saturation point (do not evaporate to dryness).', 'Cool undisturbed to grow pure blue CuSO₄·5H₂O crystals; dry between filter sheets.'],
    },
    chromatography: {
      mixture: 'Black Ink Pigment Separation',
      principle: 'Differential solubility in mobile solvent and adsorption onto stationary filter paper separates dyes by Rf value.',
      steps: ['Draw pencil baseline (never ink!) 2 cm from bottom; spot ink.', 'Suspend strip so solvent touches paper BELOW the baseline; measure Rf = d_solute / d_solvent.'],
    },
  }[method];

  return (
    <LabFrame
      title="Separation Techniques & Chromatography Lab"
      discipline="Chemistry · Practical Methods"
      level="Class 9 ICSE"
      objectives={[
        'Choose the physically optimal separation method for heterogeneous vs homogeneous mixtures.',
        'Calculate Retention Factor (Rf) accurately in paper chromatography.',
      ]}
      theory="Physical separation exploits differences in particle size, boiling point, solubility, or adsorption without altering chemical identities."
      formula="Rf = Distance of Solute / Distance of Solvent Front"
      apparatus={['Filter Funnel', 'Liebig Condenser', 'Evaporating Dish', 'Chromatography Strip']}
      guidedSteps={[
        'Switch between Filtration, Distillation, Crystallisation, and Chromatography to inspect their separating principles.',
        'In Chromatography mode, move Solute Spot and Solvent Front to compute exact Rf values (always 0 to 1).',
      ]}
      predictionPrompt="Why must the baseline in paper chromatography be drawn in PENCIL rather than ink?"
      predictionOptions={['Graphite pencil is insoluble in the solvent and will not run', 'Pencil makes colours brighter', 'Ink evaporates immediately']}
      predictionAnswerIndex={0}
      predictionFeedback="Graphite does not dissolve in water or organic solvents, preventing baseline contamination."
      observationText={`Selected: ${method.toUpperCase()} for ${methodInfo.mixture}. ${methodInfo.principle} ${method === 'chromatography' ? `Current Rf = ${rf}.` : ''}`}
      conclusionText="Matching physical properties (particle size, boiling point, solubility) lets chemists purify substances cleanly."
      challenge={{
        question: 'A pigment spot travels 4.5 cm while the solvent front travels 9.0 cm. What is its Rf value?',
        options: ['0.50', '2.00', '4.50', '0.25'],
        correctIndex: 0,
        explanation: 'Rf = 4.5 cm / 9.0 cm = 0.50 (dimensionless, always ≤ 1).',
      }}
      onReset={() => {
        setMethod('chromatography');
        setSoluteCm(5.4);
        setSolventCm(8.0);
      }}
      stage={
        <div className="space-y-4">
          {method === 'chromatography' ? (
            <svg viewBox="0 0 480 220" className="w-full h-auto" role="img" aria-label="Paper chromatography strip with Rf calculation">
              <rect x="190" y="15" width="100" height="190" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" rx="4" />
              {/* Baseline */}
              <line x1="190" y1="180" x2="290" y2="180" stroke="#475569" strokeDasharray="3 3" />
              <text x="302" y="184" fill="#94a3b8" fontSize="11" fontFamily="monospace">Pencil Baseline (0 cm)</text>
              {/* Solvent front */}
              <line x1="190" y1={180 - solventCm * 14} x2="290" y2={180 - solventCm * 14} stroke="#38bdf8" strokeWidth="2" />
              <text x="302" y={184 - solventCm * 14} fill="#38bdf8" fontSize="11" fontFamily="monospace">Solvent Front ({solventCm} cm)</text>
              {/* Pigment spot */}
              <circle cx="240" cy={180 - Math.min(soluteCm, solventCm) * 14} r="8" fill="#8b5cf6" />
              <text x="20" y={184 - Math.min(soluteCm, solventCm) * 14} fill="#a78bfa" fontSize="11" fontFamily="monospace">
                Dye Spot ({Math.min(soluteCm, solventCm)} cm) → Rf = {rf}
              </text>
            </svg>
          ) : (
            <div className="p-6 rounded-xl bg-slate-100 dark:bg-slate-900 space-y-3">
              <p className="text-xs font-mono text-sky-600 dark:text-sky-400">Mixture: {methodInfo.mixture}</p>
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{methodInfo.principle}</p>
              <ol className="list-decimal pl-5 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                {methodInfo.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-1.5">
            {(['chromatography', 'filtration', 'distillation', 'crystallisation'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={`py-2 text-xs font-semibold rounded-lg border capitalize ${
                  method === m ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300' : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          {method === 'chromatography' && (
            <>
              <LabeledSlider id="chr-sol" label="Dye Spot Distance" value={soluteCm} unit="cm" min={0.5} max={solventCm} step={0.1} onChange={setSoluteCm} />
              <LabeledSlider id="chr-fr" label="Solvent Front Distance" value={solventCm} unit="cm" min={2.0} max={10.0} step={0.2} onChange={(v) => { setSolventCm(v); if (soluteCm > v) setSoluteCm(v); }} />
            </>
          )}
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Technique" value={method} />
          <ReadoutBox label="Chromatography Rf" value={rf} />
          <ReadoutBox label="Solute Travel" value={Math.min(soluteCm, solventCm)} unit="cm" />
          <ReadoutBox label="Solvent Front" value={solventCm} unit="cm" />
        </>
      }
    />
  );
}

function GasLawsLab() {
  const [mode, setMode] = useState<'boyle' | 'charles' | 'combined'>('boyle');
  const [p1] = useState(2.0);
  const [v1] = useState(6.0);
  const [t1C] = useState(27);
  const [p2, setP2] = useState(4.0);
  const [t2C, setT2C] = useState(127);

  const res = calculateGasLaw(mode, p1, v1, t1C, p2, t2C);
  const pistonHeight = Math.max(35, Math.min(185, res.v2L * 11));

  return (
    <LabFrame
      title="Gas Behaviour & Ideal Gas Laws"
      discipline="Chemistry · Physical Chemistry"
      level="Class 9 ICSE"
      objectives={[
        'Verify Boyle’s Law (P₁V₁ = P₂V₂) at constant temperature and Charles’s Law (V₁/T₁ = V₂/T₂) in Kelvin.',
        'Observe why absolute temperature (Kelvin) is mandatory in all gas law calculations.',
      ]}
      theory="Gas particles exert pressure by colliding with container walls. Compressing volume increases collision frequency (Boyle’s Law); raising Kelvin temperature raises kinetic energy, expanding volume at constant pressure (Charles’s Law)."
      formula="(P₁V₁)/T₁ = (P₂V₂)/T₂  |  K = °C + 273.15"
      apparatus={['Frictionless Piston Cylinder', 'Pressure Gauge (atm)', 'Kelvin Thermostat']}
      guidedSteps={[
        'In Boyle’s Law mode, double P₂ from 2 atm to 4 atm and confirm V₂ halves from 6 L to 3 L.',
        'Switch to Charles’s Law and raise T₂ from 27°C (300 K) to 327°C (600 K) → volume doubles to 12 L!',
      ]}
      predictionPrompt="If you double the pressure on a trapped gas at constant temperature, what happens to its volume?"
      predictionOptions={['Halves (inverse relationship)', 'Doubles', 'Stays constant']}
      predictionAnswerIndex={0}
      predictionFeedback="By Boyle’s Law (P₁V₁ = P₂V₂), doubling P cuts V in half so the product PV remains constant."
      observationText={res.explanation}
      conclusionText="Gas laws hold strictly for a fixed mass of dry gas with temperatures expressed on the absolute Kelvin scale."
      challenge={{
        question: 'Convert 27°C to Kelvin for Charles’s Law calculations:',
        options: ['300.15 K', '246.15 K', '27 K', '373.15 K'],
        correctIndex: 0,
        explanation: 'T(K) = 27 + 273.15 = 300.15 K (commonly approximated as 300 K in ICSE numericals).',
      }}
      onReset={() => {
        setMode('boyle');
        setP2(4.0);
        setT2C(127);
      }}
      stage={
        <svg viewBox="0 0 480 240" className="w-full h-auto" role="img" aria-label="Gas cylinder piston simulation">
          {/* Cylinder */}
          <rect x="150" y="25" width="180" height="190" fill="none" stroke="#94a3b8" strokeWidth="3" />
          {/* Gas Region */}
          <rect x="152" y={213 - pistonHeight} width="176" height={pistonHeight} fill="rgba(56,189,248,0.18)" />
          {/* Piston head */}
          <rect x="150" y={201 - pistonHeight} width="180" height="12" fill="#64748b" />
          <rect x="234" y="10" width="12" height={191 - pistonHeight} fill="#94a3b8" />
          {/* Deterministic gas particle lattice inside gas volume */}
          {Array.from({ length: 12 }).map((_, idx) => {
            const col = idx % 4;
            const row = Math.floor(idx / 4);
            const px = 175 + col * 42;
            const py = 213 - pistonHeight + 14 + (row / 3) * (pistonHeight - 24);
            return <circle key={idx} cx={px} cy={py} r="4.5" fill={res.t2K > 350 ? '#f59e0b' : '#38bdf8'} />;
          })}
          <text x="18" y="45" fill="#94a3b8" fontSize="11" fontFamily="monospace">Initial: {p1} atm, {v1} L</text>
          <text x="18" y="65" fill="#94a3b8" fontSize="11" fontFamily="monospace">T₁ = {res.t1K} K</text>
          <text x="348" y="45" fill="#38bdf8" fontSize="11" fontFamily="monospace">Final V₂ = {res.v2L} L</text>
          <text x="348" y="65" fill="#f59e0b" fontSize="11" fontFamily="monospace">P₂ = {res.p2Atm} atm</text>
          <text x="348" y="85" fill="#10b981" fontSize="11" fontFamily="monospace">T₂ = {res.t2K} K</text>
        </svg>
      }
      controls={
        <div className="space-y-4">
          <div className="flex gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            {(['boyle', 'charles', 'combined'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md capitalize ${mode === m ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white' : 'text-slate-500'}`}
              >
                {m}
              </button>
            ))}
          </div>
          {mode !== 'charles' && (
            <LabeledSlider id="gas-p2" label="Final Pressure (P₂)" value={p2} unit="atm" min={1.0} max={8.0} step={0.5} onChange={setP2} />
          )}
          {mode !== 'boyle' && (
            <LabeledSlider id="gas-t2" label="Final Temp (T₂)" value={t2C} unit="°C" min={-50} max={350} step={10} onChange={setT2C} />
          )}
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Final Volume (V₂)" value={res.v2L} unit="L" />
          <ReadoutBox label="Final Pressure (P₂)" value={res.p2Atm} unit="atm" />
          <ReadoutBox label="Final Temp (T₂)" value={res.t2K} unit="K" />
          <ReadoutBox label="Constant" value={res.pvConstant} />
        </>
      }
    />
  );
}
