// Deterministic Biology Simulation Engine for ICSE Classes 9 & 10

export interface PhotosynthesisResult {
  lightIntensityPct: number;
  co2Ppm: number;
  temperatureC: number;
  photosynthesisRate: number; // arbitrary units 0..100
  respirationRate: number; // arbitrary units 0..35
  netOxygenOutput: number; // photosynthesis - respiration
  limitingFactor: 'Light Intensity' | 'CO₂ Concentration' | 'Low Temperature' | 'Enzyme Denaturation (High Temp)' | 'Near Optimal Balance';
  stomaState: 'Open' | 'Partially Open' | 'Closed (Heat Stress)';
}

export function calculatePhotosynthesis(
  lightIntensityPct: number,
  co2Ppm: number,
  temperatureC: number
): PhotosynthesisResult {
  const light = Math.max(0, Math.min(100, lightIntensityPct));
  const co2 = Math.max(50, Math.min(1200, co2Ppm));
  const temp = Math.max(5, Math.min(50, temperatureC));

  // Michaelis-Menten saturation curves for Light and CO2
  const lightFactor = light / (light + 22);
  const co2Factor = co2 / (co2 + 260);

  // Bell curve for RuBisCO enzyme activity peaking at ~28-32°C, denaturing above 42°C
  let tempFactor = 0;
  if (temp <= 30) {
    tempFactor = Math.exp(-Math.pow((temp - 30) / 15, 2));
  } else if (temp <= 45) {
    tempFactor = Math.exp(-Math.pow((temp - 30) / 8, 2));
  } else {
    tempFactor = 0.02;
  }

  // Blackman's Law of Limiting Factors weighted blend
  const photoRate = Number((100 * Math.min(lightFactor, co2Factor) * tempFactor * 1.25).toFixed(1));
  const clampedPhoto = Math.min(100, photoRate);

  // Plant cellular respiration increases steadily with temp until heat denaturation
  const respRate = Number(
    (temp > 46 ? 6 : 5 + 0.55 * temp).toFixed(1)
  );
  const netO2 = Number((clampedPhoto - respRate).toFixed(1));

  let limitingFactor: PhotosynthesisResult['limitingFactor'] = 'Near Optimal Balance';
  if (temp >= 41) {
    limitingFactor = 'Enzyme Denaturation (High Temp)';
  } else if (temp <= 14) {
    limitingFactor = 'Low Temperature';
  } else if (light < 25) {
    limitingFactor = 'Light Intensity';
  } else if (co2 < 250) {
    limitingFactor = 'CO₂ Concentration';
  }

  const stomaState: PhotosynthesisResult['stomaState'] =
    temp >= 42 ? 'Closed (Heat Stress)' : light < 10 ? 'Partially Open' : 'Open';

  return {
    lightIntensityPct: light,
    co2Ppm: co2,
    temperatureC: temp,
    photosynthesisRate: clampedPhoto,
    respirationRate: respRate,
    netOxygenOutput: netO2,
    limitingFactor,
    stomaState,
  };
}

export interface MicroscopeResult {
  eyepieceX: number;
  objectiveX: number;
  totalMagnification: number;
  fieldOfViewMm: number;
  resolutionNote: string;
}

export function calculateMicroscope(eyepieceX: number, objectiveX: number): MicroscopeResult {
  const total = eyepieceX * objectiveX;
  const fieldOfViewMm = Number((18 / total * 10).toFixed(2));
  const resolutionNote =
    total <= 100
      ? 'Low power: ideal for locating specimens and viewing whole tissues.'
      : total <= 400
        ? 'High power: resolves nuclei, cell walls, chloroplasts, and stomata.'
        : 'Oil immersion scale: reveals fine bacterial and chromatin detail.';
  return {
    eyepieceX,
    objectiveX,
    totalMagnification: total,
    fieldOfViewMm,
    resolutionNote,
  };
}

export interface OrganelleInfo {
  id: string;
  name: string;
  presentIn: 'both' | 'plant' | 'animal';
  summary: string;
  icseFunction: string;
  color: string;
}

export const CELL_ORGANELLES: OrganelleInfo[] = [
  { id: 'nucleus', name: 'Nucleus', presentIn: 'both', summary: 'Control centre containing chromatin fibres and nucleolus.', icseFunction: 'Regulates all cellular activities and carries hereditary information (DNA) across cell divisions.', color: '#8b5cf6' },
  { id: 'mitochondria', name: 'Mitochondria', presentIn: 'both', summary: 'Double-membrane organelle with folded inner cristae.', icseFunction: 'Site of aerobic cellular respiration; releases energy stored as ATP ("powerhouse of the cell").', color: '#0284c7' },
  { id: 'chloroplast', name: 'Chloroplast', presentIn: 'plant', summary: 'Green plastid containing chlorophyll inside grana stacks.', icseFunction: 'Captures solar energy to synthesise glucose from CO₂ and H₂O during photosynthesis.', color: '#10b981' },
  { id: 'cell_wall', name: 'Cell Wall', presentIn: 'plant', summary: 'Rigid, freely permeable outer layer made of cellulose.', icseFunction: 'Provides definite shape, mechanical strength, and protection against bursting in hypotonic solutions.', color: '#059669' },
  { id: 'vacuole', name: 'Large Central Vacuole', presentIn: 'plant', summary: 'Fluid-filled sac bounded by the tonoplast containing cell sap.', icseFunction: 'Maintains cell turgidity, stores water, mineral ions, and pigments (anthocyanins).', color: '#38bdf8' },
  { id: 'er', name: 'Endoplasmic Reticulum (ER)', presentIn: 'both', summary: 'Network of tubular membranes continuous with the nuclear membrane.', icseFunction: 'Rough ER (with ribosomes) synthesises and transports proteins; Smooth ER synthesises lipids.', color: '#6366f1' },
  { id: 'golgi', name: 'Golgi Apparatus', presentIn: 'both', summary: 'Stacks of flattened cisternae and vesicles (dictyosomes in plants).', icseFunction: 'Packages, modifies, and secretes enzymes, hormones, and cell wall components.', color: '#14b8a6' },
  { id: 'centrosome', name: 'Centrosome & Centrioles', presentIn: 'animal', summary: 'Paired cylindrical microtubules near the nucleus.', icseFunction: 'Initiates and regulates spindle fibre formation during animal cell mitosis.', color: '#f59e0b' },
  { id: 'lysosome', name: 'Lysosome', presentIn: 'animal', summary: 'Single-membrane vesicles rich in digestive hydrolytic enzymes.', icseFunction: 'Intracellular digestion of worn-out organelles and foreign pathogens.', color: '#ef4444' },
];

export interface SkinStructure {
  id: string;
  name: string;
  layer: 'Epidermis' | 'Dermis' | 'Subcutaneous';
  role: string;
  thermoregulation: string;
}

export const SKIN_STRUCTURES: SkinStructure[] = [
  { id: 'stratum_corneum', name: 'Cornified Layer (Stratum Corneum)', layer: 'Epidermis', role: 'Outermost dead keratinised cells forming a waterproof barrier against microbes and mechanical abrasion.', thermoregulation: 'Limits uncontrolled water evaporation.' },
  { id: 'malpighian', name: 'Malpighian (Germinative) Layer', layer: 'Epidermis', role: 'Actively dividing basal cells containing melanin pigment that shields against UV radiation.', thermoregulation: 'Continuously replaces shed surface cells.' },
  { id: 'sweat_gland', name: 'Sweat Gland', layer: 'Dermis', role: 'Coiled tubular gland opening onto skin surface via a sweat pore; excretes water, NaCl, and traces of urea.', thermoregulation: 'Evaporation of sweat absorbs latent heat, cooling the body.' },
  { id: 'sebaceous', name: 'Sebaceous Gland', layer: 'Dermis', role: 'Secretes oily sebum into hair follicles to keep skin supple and inhibit bacterial growth.', thermoregulation: 'Forms a thin lipid film reducing heat loss in cold air.' },
  { id: 'hair_follicle', name: 'Hair Follicle & Erector Muscle', layer: 'Dermis', role: 'Houses hair root; arrector pili smooth muscle contracts during cold or fear ("goosebumps").', thermoregulation: 'Traps a tiny insulating layer of air near the skin.' },
  { id: 'capillaries', name: 'Dermal Blood Capillaries', layer: 'Dermis', role: 'Supply oxygen and nutrients to living skin cells and sensory endings.', thermoregulation: 'Vasodilation increases heat radiation when hot; vasoconstriction conserves heat when cold.' },
  { id: 'adipose', name: 'Adipose Tissue (Subcutaneous Fat)', layer: 'Subcutaneous', role: 'Fat-storing cells cushioning underlying muscles and storing reserve energy.', thermoregulation: 'Acts as a thermal insulator minimising core heat loss.' },
];
