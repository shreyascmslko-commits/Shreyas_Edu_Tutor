// Deterministic Chemistry Simulation Engine for ICSE Classes 9 & 10

export interface ElementInfo {
  z: number;
  symbol: string;
  name: string;
  atomicMass: number;
  group: number;
  period: number;
  category: 'Alkali Metal' | 'Alkaline Earth' | 'Non-metal' | 'Halogen' | 'Noble Gas' | 'Metalloid' | 'Post-Transition' | 'Transition Metal';
  valency: string;
  electronegativity: number | null;
  atomicRadiusPm: number;
  icseNote: string;
}

export const PERIODIC_ELEMENTS: ElementInfo[] = [
  { z: 1, symbol: 'H', name: 'Hydrogen', atomicMass: 1.008, group: 1, period: 1, category: 'Non-metal', valency: '1', electronegativity: 2.2, atomicRadiusPm: 53, icseNote: 'Lightest element; burns with a pale blue flame and pop sound.' },
  { z: 2, symbol: 'He', name: 'Helium', atomicMass: 4.003, group: 18, period: 1, category: 'Noble Gas', valency: '0', electronegativity: null, atomicRadiusPm: 31, icseNote: 'Complete duplet (2); chemically inert noble gas.' },
  { z: 3, symbol: 'Li', name: 'Lithium', atomicMass: 6.94, group: 1, period: 2, category: 'Alkali Metal', valency: '1', electronegativity: 0.98, atomicRadiusPm: 167, icseNote: 'Lightest alkali metal; forms Li+ ion readily.' },
  { z: 4, symbol: 'Be', name: 'Beryllium', atomicMass: 9.012, group: 2, period: 2, category: 'Alkaline Earth', valency: '2', electronegativity: 1.57, atomicRadiusPm: 112, icseNote: 'Group 2 element with 2 valence electrons.' },
  { z: 5, symbol: 'B', name: 'Boron', atomicMass: 10.81, group: 13, period: 2, category: 'Metalloid', valency: '3', electronegativity: 2.04, atomicRadiusPm: 87, icseNote: 'Metalloid showing properties intermediate between metals and non-metals.' },
  { z: 6, symbol: 'C', name: 'Carbon', atomicMass: 12.011, group: 14, period: 2, category: 'Non-metal', valency: '4', electronegativity: 2.55, atomicRadiusPm: 67, icseNote: 'Tetravalent; forms covalent bonds and long chains via catenation.' },
  { z: 7, symbol: 'N', name: 'Nitrogen', atomicMass: 14.007, group: 15, period: 2, category: 'Non-metal', valency: '3', electronegativity: 3.04, atomicRadiusPm: 56, icseNote: 'Forms triple covalent bond in N2; 78% of Earth’s atmosphere.' },
  { z: 8, symbol: 'O', name: 'Oxygen', atomicMass: 15.999, group: 16, period: 2, category: 'Non-metal', valency: '2', electronegativity: 3.44, atomicRadiusPm: 48, icseNote: 'Highly electronegative; supports combustion and respiration.' },
  { z: 9, symbol: 'F', name: 'Fluorine', atomicMass: 18.998, group: 17, period: 2, category: 'Halogen', valency: '1', electronegativity: 3.98, atomicRadiusPm: 42, icseNote: 'Most electronegative element in the periodic table.' },
  { z: 10, symbol: 'Ne', name: 'Neon', atomicMass: 20.18, group: 18, period: 2, category: 'Noble Gas', valency: '0', electronegativity: null, atomicRadiusPm: 38, icseNote: 'Stable octet (2, 8); zero valency.' },
  { z: 11, symbol: 'Na', name: 'Sodium', atomicMass: 22.99, group: 1, period: 3, category: 'Alkali Metal', valency: '1', electronegativity: 0.93, atomicRadiusPm: 190, icseNote: 'Soft alkali metal stored under kerosene; reacts vigorously with cold water.' },
  { z: 12, symbol: 'Mg', name: 'Magnesium', atomicMass: 24.305, group: 2, period: 3, category: 'Alkaline Earth', valency: '2', electronegativity: 1.31, atomicRadiusPm: 145, icseNote: 'Burns with a dazzling white flame forming MgO.' },
  { z: 13, symbol: 'Al', name: 'Aluminium', atomicMass: 26.982, group: 13, period: 3, category: 'Post-Transition', valency: '3', electronegativity: 1.61, atomicRadiusPm: 118, icseNote: 'Extracted from bauxite via Hall-Héroult electrolytic process; amphoteric oxide.' },
  { z: 14, symbol: 'Si', name: 'Silicon', atomicMass: 28.085, group: 14, period: 3, category: 'Metalloid', valency: '4', electronegativity: 1.9, atomicRadiusPm: 111, icseNote: 'Semiconductor foundational to modern microchips and solar cells.' },
  { z: 15, symbol: 'P', name: 'Phosphorus', atomicMass: 30.974, group: 15, period: 3, category: 'Non-metal', valency: '3, 5', electronegativity: 2.19, atomicRadiusPm: 98, icseNote: 'Exhibits allotropy (white and red phosphorus).' },
  { z: 16, symbol: 'S', name: 'Sulphur', atomicMass: 32.06, group: 16, period: 3, category: 'Non-metal', valency: '2', electronegativity: 2.58, atomicRadiusPm: 88, icseNote: 'Key raw material in Contact Process for sulphuric acid (H2SO4).' },
  { z: 17, symbol: 'Cl', name: 'Chlorine', atomicMass: 35.45, group: 17, period: 3, category: 'Halogen', valency: '1', electronegativity: 3.16, atomicRadiusPm: 79, icseNote: 'Greenish-yellow halogen gas; forms ionic NaCl with sodium.' },
  { z: 18, symbol: 'Ar', name: 'Argon', atomicMass: 39.948, group: 18, period: 3, category: 'Noble Gas', valency: '0', electronegativity: null, atomicRadiusPm: 71, icseNote: 'Inert gas (2, 8, 8) used inside incandescent bulbs.' },
  { z: 19, symbol: 'K', name: 'Potassium', atomicMass: 39.098, group: 1, period: 4, category: 'Alkali Metal', valency: '1', electronegativity: 0.82, atomicRadiusPm: 243, icseNote: 'Highly reactive alkali metal; lilac flame test.' },
  { z: 20, symbol: 'Ca', name: 'Calcium', atomicMass: 40.078, group: 2, period: 4, category: 'Alkaline Earth', valency: '2', electronegativity: 1.0, atomicRadiusPm: 194, icseNote: 'Forms Ca(OH)2 (slaked lime) and CaCO3 (limestone); brick-red flame test.' },
  { z: 26, symbol: 'Fe', name: 'Iron', atomicMass: 55.845, group: 8, period: 4, category: 'Transition Metal', valency: '2, 3', electronegativity: 1.83, atomicRadiusPm: 156, icseNote: 'Shows variable valency (Fe2+ ferrous, Fe3+ ferric); catalyst in Haber process.' },
  { z: 29, symbol: 'Cu', name: 'Copper', atomicMass: 63.546, group: 11, period: 4, category: 'Transition Metal', valency: '1, 2', electronegativity: 1.9, atomicRadiusPm: 145, icseNote: 'Reddish-brown metal; aqueous CuSO4 is blue; refined electrolytically.' },
  { z: 30, symbol: 'Zn', name: 'Zinc', atomicMass: 65.38, group: 12, period: 4, category: 'Transition Metal', valency: '2', electronegativity: 1.65, atomicRadiusPm: 142, icseNote: 'Used for galvanising iron and laboratory preparation of H2 gas.' },
  { z: 35, symbol: 'Br', name: 'Bromine', atomicMass: 79.904, group: 17, period: 4, category: 'Halogen', valency: '1', electronegativity: 2.96, atomicRadiusPm: 94, icseNote: 'Only non-metal liquid at room temperature; tests unsaturation in alkenes.' },
];

export interface BohrAtomResult {
  protons: number;
  neutrons: number;
  electrons: number;
  atomicNumber: number;
  massNumber: number;
  netCharge: number;
  chargeLabel: string;
  elementName: string;
  symbol: string;
  shells: number[]; // K, L, M, N (simplified Bohr model for Z = 1..20)
  valenceElectrons: number;
  valency: number;
  ionType: 'Neutral Atom' | 'Cation' | 'Anion';
  modelNote: string;
}

export function calculateBohrAtom(protons: number, neutrons: number, electrons: number): BohrAtomResult {
  const p = Math.max(1, Math.min(20, Math.round(protons)));
  const n = Math.max(0, Math.min(24, Math.round(neutrons)));
  const e = Math.max(0, Math.min(20, Math.round(electrons)));

  const element = PERIODIC_ELEMENTS.find((el) => el.z === p) ?? PERIODIC_ELEMENTS[0];
  const netCharge = p - e;

  // ICSE Bohr shell distribution for first 20 elements: 2, 8, 8, 2
  const capacities = [2, 8, 8, 2];
  const shells: number[] = [];
  let remaining = e;
  for (const cap of capacities) {
    if (remaining <= 0) break;
    const take = Math.min(remaining, cap);
    shells.push(take);
    remaining -= take;
  }

  const valenceElectrons = shells.length > 0 ? shells[shells.length - 1] : 0;
  let valency = 0;
  if (p === 2 && e === 2) {
    valency = 0;
  } else if (shells.length === 1) {
    valency = Math.min(valenceElectrons, 2 - valenceElectrons);
  } else {
    valency = valenceElectrons <= 4 ? valenceElectrons : 8 - valenceElectrons;
  }

  const chargeLabel =
    netCharge === 0
      ? '0 (Neutral)'
      : netCharge > 0
        ? `+${netCharge}`
        : `${netCharge}`;

  const ionType: BohrAtomResult['ionType'] =
    netCharge === 0 ? 'Neutral Atom' : netCharge > 0 ? 'Cation' : 'Anion';

  return {
    protons: p,
    neutrons: n,
    electrons: e,
    atomicNumber: p,
    massNumber: p + n,
    netCharge,
    chargeLabel,
    elementName: element.name,
    symbol: element.symbol,
    shells,
    valenceElectrons,
    valency,
    ionType,
    modelNote: 'Simplified ICSE Bohr shell model (2, 8, 8, 2) applicable to Z = 1 to 20.',
  };
}

export interface ChemicalFormula {
  formula: string;
  atoms: Record<string, number>;
}

export interface BalanceEquationChallenge {
  id: string;
  title: string;
  category: string;
  reactants: ChemicalFormula[];
  products: ChemicalFormula[];
  solution: number[]; // coefficients for reactants followed by products
  explanation: string;
}

export const CHEMICAL_EQUATIONS: BalanceEquationChallenge[] = [
  {
    id: 'water_formation',
    title: 'Formation of Water',
    category: 'Combination',
    reactants: [
      { formula: 'H₂', atoms: { H: 2 } },
      { formula: 'O₂', atoms: { O: 2 } },
    ],
    products: [{ formula: 'H₂O', atoms: { H: 2, O: 1 } }],
    solution: [2, 1, 2],
    explanation: 'Two H₂ molecules (4 H atoms) combine with one O₂ molecule (2 O atoms) to form two H₂O molecules.',
  },
  {
    id: 'haber_process',
    title: 'Haber Process (Ammonia Synthesis)',
    category: 'ICSE Class 10',
    reactants: [
      { formula: 'N₂', atoms: { N: 2 } },
      { formula: 'H₂', atoms: { H: 2 } },
    ],
    products: [{ formula: 'NH₃', atoms: { N: 1, H: 3 } }],
    solution: [1, 3, 2],
    explanation: '1 N₂ + 3 H₂ ⇌ 2 NH₃ (450–500°C, 200 atm, finely divided Fe catalyst with Mo promoter).',
  },
  {
    id: 'zinc_hcl',
    title: 'Lab Preparation of Hydrogen',
    category: 'Displacement',
    reactants: [
      { formula: 'Zn', atoms: { Zn: 1 } },
      { formula: 'HCl', atoms: { H: 1, Cl: 1 } },
    ],
    products: [
      { formula: 'ZnCl₂', atoms: { Zn: 1, Cl: 2 } },
      { formula: 'H₂', atoms: { H: 2 } },
    ],
    solution: [1, 2, 1, 1],
    explanation: 'Granulated zinc displaces hydrogen from dilute HCl: 2 HCl supplies both 2 Cl and 2 H atoms.',
  },
  {
    id: 'neutralisation',
    title: 'Acid-Base Neutralisation',
    category: 'Double Decomposition',
    reactants: [
      { formula: 'H₂SO₄', atoms: { H: 2, S: 1, O: 4 } },
      { formula: 'NaOH', atoms: { Na: 1, O: 1, H: 1 } },
    ],
    products: [
      { formula: 'Na₂SO₄', atoms: { Na: 2, S: 1, O: 4 } },
      { formula: 'H₂O', atoms: { H: 2, O: 1 } },
    ],
    solution: [1, 2, 1, 2],
    explanation: 'Dibasic sulphuric acid neutralises 2 moles of NaOH to yield 1 mole of sodium sulphate and 2 moles of water.',
  },
  {
    id: 'methane_combustion',
    title: 'Complete Combustion of Methane',
    category: 'Organic Chemistry',
    reactants: [
      { formula: 'CH₄', atoms: { C: 1, H: 4 } },
      { formula: 'O₂', atoms: { O: 2 } },
    ],
    products: [
      { formula: 'CO₂', atoms: { C: 1, O: 2 } },
      { formula: 'H₂O', atoms: { H: 2, O: 1 } },
    ],
    solution: [1, 2, 1, 2],
    explanation: '1 C forms 1 CO₂; 4 H form 2 H₂O; total oxygen atoms needed on right = 2 + 2 = 4, so 2 O₂.',
  },
  {
    id: 'iron_oxide',
    title: 'Reduction of Ferric Oxide',
    category: 'Metallurgy',
    reactants: [
      { formula: 'Fe₂O₃', atoms: { Fe: 2, O: 3 } },
      { formula: 'CO', atoms: { C: 1, O: 1 } },
    ],
    products: [
      { formula: 'Fe', atoms: { Fe: 1 } },
      { formula: 'CO₂', atoms: { C: 1, O: 2 } },
    ],
    solution: [1, 3, 2, 3],
    explanation: 'Each of the 3 oxygen atoms in Fe₂O₃ oxidises one CO molecule into CO₂, liberating 2 Fe atoms.',
  },
];

export interface EquationVerification {
  isBalanced: boolean;
  isLowestRatio: boolean;
  leftCounts: Record<string, number>;
  rightCounts: Record<string, number>;
  unbalancedElements: string[];
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export function verifyEquationBalance(
  challenge: BalanceEquationChallenge,
  coefficients: number[]
): EquationVerification {
  const leftCounts: Record<string, number> = {};
  const rightCounts: Record<string, number> = {};

  challenge.reactants.forEach((item, idx) => {
    const c = Math.max(1, Math.round(coefficients[idx] ?? 1));
    for (const [el, count] of Object.entries(item.atoms)) {
      leftCounts[el] = (leftCounts[el] ?? 0) + count * c;
    }
  });

  challenge.products.forEach((item, idx) => {
    const c = Math.max(1, Math.round(coefficients[challenge.reactants.length + idx] ?? 1));
    for (const [el, count] of Object.entries(item.atoms)) {
      rightCounts[el] = (rightCounts[el] ?? 0) + count * c;
    }
  });

  const allElements = Array.from(new Set([...Object.keys(leftCounts), ...Object.keys(rightCounts)]));
  const unbalancedElements = allElements.filter((el) => (leftCounts[el] ?? 0) !== (rightCounts[el] ?? 0));
  const isBalanced = unbalancedElements.length === 0;

  const cleanCoeffs = coefficients.map((n) => Math.max(1, Math.round(n)));
  const divisor = cleanCoeffs.reduce((acc, val) => gcd(acc, val));

  return {
    isBalanced,
    isLowestRatio: isBalanced && divisor === 1,
    leftCounts,
    rightCounts,
    unbalancedElements,
  };
}

export interface ElectrolysisResult {
  electrolyte: 'acidified_water' | 'brine';
  voltageV: number;
  durationMin: number;
  isActive: boolean;
  cathodeGas: string;
  anodeGas: string;
  cathodeVolumeMl: number;
  anodeVolumeMl: number;
  volumeRatio: string;
  cathodeHalfEquation: string;
  anodeHalfEquation: string;
  remainingSolutionNote: string;
}

export function calculateElectrolysis(
  electrolyte: 'acidified_water' | 'brine',
  voltageV: number,
  durationMin: number
): ElectrolysisResult {
  const v = Math.max(0, Math.min(12, voltageV));
  const t = Math.max(1, Math.min(30, durationMin));
  const threshold = electrolyte === 'acidified_water' ? 1.5 : 2.2;
  const isActive = v >= threshold;

  if (electrolyte === 'acidified_water') {
    // 2H2O -> 2H2 (cathode) + O2 (anode): exact 2:1 gas volume ratio
    const o2Vol = isActive ? Number(((v - threshold + 0.8) * t * 0.6).toFixed(1)) : 0;
    const h2Vol = Number((o2Vol * 2).toFixed(1));
    return {
      electrolyte,
      voltageV: v,
      durationMin: t,
      isActive,
      cathodeGas: 'Hydrogen (H₂)',
      anodeGas: 'Oxygen (O₂)',
      cathodeVolumeMl: h2Vol,
      anodeVolumeMl: o2Vol,
      volumeRatio: '2 : 1 (H₂ : O₂)',
      cathodeHalfEquation: '4H⁺ + 4e⁻ → 2H₂(g)',
      anodeHalfEquation: '4OH⁻ − 4e⁻ → 2H₂O(l) + O₂(g)',
      remainingSolutionNote: 'Dilute H₂SO₄ catalyses ionisation of water; platinum inert electrodes prevent side reactions.',
    };
  }

  // Aqueous NaCl (Brine) conceptual simulation: H2 at cathode, Cl2 at anode (1:1 molar ratio)
  const gasVol = isActive ? Number(((v - threshold + 0.8) * t * 0.7).toFixed(1)) : 0;
  return {
    electrolyte,
    voltageV: v,
    durationMin: t,
    isActive,
    cathodeGas: 'Hydrogen (H₂)',
    anodeGas: 'Chlorine (Cl₂)',
    cathodeVolumeMl: gasVol,
    anodeVolumeMl: gasVol,
    volumeRatio: '1 : 1 (H₂ : Cl₂)',
    cathodeHalfEquation: '2H⁺ + 2e⁻ → H₂(g)',
    anodeHalfEquation: '2Cl⁻ − 2e⁻ → Cl₂(g)',
    remainingSolutionNote: 'Na⁺ and OH⁻ remain in solution forming alkaline NaOH. Conceptual simulation only — chlorine is a toxic gas.',
  };
}

export interface GasLawResult {
  mode: 'boyle' | 'charles' | 'combined';
  p1Atm: number;
  v1L: number;
  t1K: number;
  p2Atm: number;
  v2L: number;
  t2K: number;
  pvConstant: number;
  explanation: string;
}

export function calculateGasLaw(
  mode: 'boyle' | 'charles' | 'combined',
  p1Atm: number,
  v1L: number,
  t1C: number,
  p2AtmInput: number,
  t2CInput: number
): GasLawResult {
  const p1 = Math.max(0.5, Math.min(10, p1Atm));
  const v1 = Math.max(1, Math.min(20, v1L));
  const t1K = Math.max(100, t1C + 273.15);

  if (mode === 'boyle') {
    const p2 = Math.max(0.5, Math.min(10, p2AtmInput));
    const v2 = (p1 * v1) / p2;
    return {
      mode,
      p1Atm: p1,
      v1L: v1,
      t1K: Number(t1K.toFixed(2)),
      p2Atm: p2,
      v2L: Number(v2.toFixed(2)),
      t2K: Number(t1K.toFixed(2)),
      pvConstant: Number((p1 * v1).toFixed(2)),
      explanation: `At constant temperature (${t1K.toFixed(1)} K), pressure is inversely proportional to volume: P₁V₁ = P₂V₂ = ${(p1 * v1).toFixed(2)} atm·L.`,
    };
  }

  if (mode === 'charles') {
    const t2K = Math.max(100, t2CInput + 273.15);
    const v2 = (v1 * t2K) / t1K;
    return {
      mode,
      p1Atm: p1,
      v1L: v1,
      t1K: Number(t1K.toFixed(2)),
      p2Atm: p1,
      v2L: Number(v2.toFixed(2)),
      t2K: Number(t2K.toFixed(2)),
      pvConstant: Number((v1 / t1K).toFixed(4)),
      explanation: `At constant pressure (${p1} atm), volume is directly proportional to Kelvin temperature: V₁/T₁ = V₂/T₂.`,
    };
  }

  const p2 = Math.max(0.5, Math.min(10, p2AtmInput));
  const t2K = Math.max(100, t2CInput + 273.15);
  const v2 = (p1 * v1 * t2K) / (t1K * p2);
  return {
    mode,
    p1Atm: p1,
    v1L: v1,
    t1K: Number(t1K.toFixed(2)),
    p2Atm: p2,
    v2L: Number(v2.toFixed(2)),
    t2K: Number(t2K.toFixed(2)),
    pvConstant: Number(((p1 * v1) / t1K).toFixed(4)),
    explanation: `Combined gas law: (P₁V₁)/T₁ = (P₂V₂)/T₂ = ${((p1 * v1) / t1K).toFixed(4)} atm·L/K.`,
  };
}

export function calculateChromatographyRf(soluteDistanceCm: number, solventFrontCm: number): number {
  const solvent = Math.max(1, solventFrontCm);
  const solute = Math.max(0, Math.min(solvent, soluteDistanceCm));
  return Number((solute / solvent).toFixed(3));
}
