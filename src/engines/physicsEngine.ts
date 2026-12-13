// Deterministic Physics Simulation Engine for ICSE Classes 9 & 10

export interface PlaneMirrorResult {
  angleOfIncidence: number;
  angleOfReflection: number;
  angleWithMirror: number;
  deviationAngle: number;
  objectDistanceCm: number;
  imageDistanceCm: number;
  lateralInversion: boolean;
}

export function calculatePlaneMirror(angleOfIncidenceDeg: number, objectDistanceCm: number): PlaneMirrorResult {
  const i = Math.max(0, Math.min(89, angleOfIncidenceDeg));
  const d = Math.max(5, Math.min(100, objectDistanceCm));
  return {
    angleOfIncidence: i,
    angleOfReflection: i,
    angleWithMirror: 90 - i,
    deviationAngle: 180 - 2 * i,
    objectDistanceCm: d,
    imageDistanceCm: d,
    lateralInversion: true,
  };
}

export type MirrorType = 'concave' | 'convex';

export interface SphericalMirrorResult {
  mirrorType: MirrorType;
  u: number; // New Cartesian Sign Convention: negative for real object in front of mirror
  f: number; // Negative for concave, positive for convex
  R: number; // 2f
  v: number | null; // null when image at infinity
  magnification: number | null;
  imageHeightCm: number | null;
  nature: 'Real' | 'Virtual' | 'At Infinity';
  orientation: 'Inverted' | 'Erect' | 'Undefined';
  size: 'Highly Diminished' | 'Diminished' | 'Same Size' | 'Magnified' | 'Highly Magnified';
}

export function calculateSphericalMirror(
  mirrorType: MirrorType,
  objectDistanceMagCm: number,
  focalLengthMagCm: number,
  objectHeightCm: number = 4
): SphericalMirrorResult {
  const u = -Math.max(2, Math.min(120, objectDistanceMagCm));
  const fMag = Math.max(5, Math.min(50, focalLengthMagCm));
  const f = mirrorType === 'concave' ? -fMag : fMag;
  const R = 2 * f;

  // 1/v = 1/f - 1/u
  const invV = 1 / f - 1 / u;
  if (Math.abs(invV) < 1e-6) {
    return {
      mirrorType,
      u,
      f,
      R,
      v: null,
      magnification: null,
      imageHeightCm: null,
      nature: 'At Infinity',
      orientation: 'Undefined',
      size: 'Highly Magnified',
    };
  }

  const v = 1 / invV;
  const m = -v / u;
  const absM = Math.abs(m);
  const imageHeightCm = m * objectHeightCm;

  const nature = v < 0 ? 'Real' : 'Virtual';
  const orientation = m < 0 ? 'Inverted' : 'Erect';
  let size: SphericalMirrorResult['size'] = 'Same Size';
  if (absM < 0.25) size = 'Highly Diminished';
  else if (absM < 0.98) size = 'Diminished';
  else if (absM <= 1.02) size = 'Same Size';
  else if (absM < 3.5) size = 'Magnified';
  else size = 'Highly Magnified';

  return {
    mirrorType,
    u,
    f,
    R,
    v: Number(v.toFixed(2)),
    magnification: Number(m.toFixed(2)),
    imageHeightCm: Number(imageHeightCm.toFixed(2)),
    nature,
    orientation,
    size,
  };
}

export interface RefractionResult {
  n1: number;
  n2: number;
  incidentAngleDeg: number;
  refractedAngleDeg: number | null;
  criticalAngleDeg: number | null;
  isTotalInternalReflection: boolean;
  deviationDeg: number;
  speedRatio: number; // v1 / v2 = n2 / n1
}

export function calculateRefraction(incidentAngleDeg: number, n1: number, n2: number): RefractionResult {
  const i = Math.max(0, Math.min(89, incidentAngleDeg));
  const safeN1 = Math.max(1.0, Math.min(2.5, n1));
  const safeN2 = Math.max(1.0, Math.min(2.5, n2));

  const sinI = Math.sin((i * Math.PI) / 180);
  const sinR = (safeN1 / safeN2) * sinI;
  const criticalAngleDeg = safeN1 > safeN2
    ? Number(((Math.asin(safeN2 / safeN1) * 180) / Math.PI).toFixed(2))
    : null;

  if (sinR > 1) {
    return {
      n1: safeN1,
      n2: safeN2,
      incidentAngleDeg: i,
      refractedAngleDeg: null,
      criticalAngleDeg,
      isTotalInternalReflection: true,
      deviationDeg: Number((180 - 2 * i).toFixed(2)),
      speedRatio: Number((safeN2 / safeN1).toFixed(3)),
    };
  }

  const r = (Math.asin(sinR) * 180) / Math.PI;
  return {
    n1: safeN1,
    n2: safeN2,
    incidentAngleDeg: i,
    refractedAngleDeg: Number(r.toFixed(2)),
    criticalAngleDeg,
    isTotalInternalReflection: false,
    deviationDeg: Number(Math.abs(i - r).toFixed(2)),
    speedRatio: Number((safeN2 / safeN1).toFixed(3)),
  };
}

export type LensType = 'convex' | 'concave';

export interface ThinLensResult {
  lensType: LensType;
  u: number;
  f: number;
  v: number | null;
  magnification: number | null;
  powerDioptre: number;
  nature: 'Real' | 'Virtual' | 'At Infinity';
  orientation: 'Inverted' | 'Erect' | 'Undefined';
  size: 'Diminished' | 'Same Size' | 'Magnified' | 'Highly Magnified';
}

export function calculateThinLens(lensType: LensType, objectDistanceMagCm: number, focalLengthMagCm: number): ThinLensResult {
  const u = -Math.max(2, Math.min(120, objectDistanceMagCm));
  const fMag = Math.max(5, Math.min(50, focalLengthMagCm));
  const f = lensType === 'convex' ? fMag : -fMag;
  const powerDioptre = Number((100 / f).toFixed(2));

  // 1/v = 1/f + 1/u
  const invV = 1 / f + 1 / u;
  if (Math.abs(invV) < 1e-6) {
    return {
      lensType,
      u,
      f,
      v: null,
      magnification: null,
      powerDioptre,
      nature: 'At Infinity',
      orientation: 'Undefined',
      size: 'Highly Magnified',
    };
  }

  const v = 1 / invV;
  const m = v / u;
  const absM = Math.abs(m);
  const nature = v > 0 ? 'Real' : 'Virtual';
  const orientation = m < 0 ? 'Inverted' : 'Erect';
  const size = absM < 0.98 ? 'Diminished' : absM <= 1.02 ? 'Same Size' : 'Magnified';

  return {
    lensType,
    u,
    f,
    v: Number(v.toFixed(2)),
    magnification: Number(m.toFixed(2)),
    powerDioptre,
    nature,
    orientation,
    size,
  };
}

export interface CircuitResult {
  mode: 'series' | 'parallel';
  switchClosed: boolean;
  voltageV: number;
  r1Ohm: number;
  r2Ohm: number;
  equivalentResistanceOhm: number;
  totalCurrentA: number;
  i1A: number;
  i2A: number;
  v1V: number;
  v2V: number;
  totalPowerW: number;
}

export function calculateCircuit(
  mode: 'series' | 'parallel',
  voltageV: number,
  r1Ohm: number,
  r2Ohm: number,
  switchClosed: boolean
): CircuitResult {
  const V = Math.max(1, Math.min(24, voltageV));
  const R1 = Math.max(1, Math.min(100, r1Ohm));
  const R2 = Math.max(1, Math.min(100, r2Ohm));

  const req = mode === 'series' ? R1 + R2 : (R1 * R2) / (R1 + R2);
  if (!switchClosed) {
    return {
      mode,
      switchClosed,
      voltageV: V,
      r1Ohm: R1,
      r2Ohm: R2,
      equivalentResistanceOhm: Number(req.toFixed(2)),
      totalCurrentA: 0,
      i1A: 0,
      i2A: 0,
      v1V: 0,
      v2V: 0,
      totalPowerW: 0,
    };
  }

  const totalI = V / req;
  const i1 = mode === 'series' ? totalI : V / R1;
  const i2 = mode === 'series' ? totalI : V / R2;
  const v1 = mode === 'series' ? totalI * R1 : V;
  const v2 = mode === 'series' ? totalI * R2 : V;

  return {
    mode,
    switchClosed,
    voltageV: V,
    r1Ohm: R1,
    r2Ohm: R2,
    equivalentResistanceOhm: Number(req.toFixed(2)),
    totalCurrentA: Number(totalI.toFixed(3)),
    i1A: Number(i1.toFixed(3)),
    i2A: Number(i2.toFixed(3)),
    v1V: Number(v1.toFixed(2)),
    v2V: Number(v2.toFixed(2)),
    totalPowerW: Number((V * totalI).toFixed(2)),
  };
}

export interface CalorimetryMaterial {
  id: string;
  name: string;
  specificHeatJPerKgK: number; // J / (kg·K)
}

export const CALORIMETRY_MATERIALS: CalorimetryMaterial[] = [
  { id: 'water', name: 'Water', specificHeatJPerKgK: 4200 },
  { id: 'aluminium', name: 'Aluminium', specificHeatJPerKgK: 900 },
  { id: 'glass', name: 'Glass', specificHeatJPerKgK: 840 },
  { id: 'iron', name: 'Iron', specificHeatJPerKgK: 460 },
  { id: 'copper', name: 'Copper', specificHeatJPerKgK: 390 },
  { id: 'brass', name: 'Brass', specificHeatJPerKgK: 380 },
];

export interface CalorimetryResult {
  equilibriumTempC: number;
  heatTransferredJ: number;
  hotDeltaTC: number;
  coldDeltaTC: number;
}

export function calculateCalorimetry(
  m1Kg: number,
  c1: number,
  t1C: number,
  m2Kg: number,
  c2: number,
  t2C: number
): CalorimetryResult {
  const mass1 = Math.max(0.05, Math.min(10, m1Kg));
  const mass2 = Math.max(0.05, Math.min(10, m2Kg));
  // Neglecting heat loss to surroundings: m1*c1*(T1 - Tf) = m2*c2*(Tf - T2)
  const tf = (mass1 * c1 * t1C + mass2 * c2 * t2C) / (mass1 * c1 + mass2 * c2);
  const q = Math.abs(mass1 * c1 * (t1C - tf));
  return {
    equilibriumTempC: Number(tf.toFixed(2)),
    heatTransferredJ: Number(q.toFixed(1)),
    hotDeltaTC: Number((t1C - tf).toFixed(2)),
    coldDeltaTC: Number((tf - t2C).toFixed(2)),
  };
}

export interface KinematicsPoint {
  t: number;
  s: number;
  v: number;
}

export interface KinematicsResult {
  initialVelocityMs: number;
  accelerationMs2: number;
  durationS: number;
  finalVelocityMs: number;
  displacementM: number;
  averageVelocityMs: number;
  points: KinematicsPoint[];
}

export function calculateKinematics(u: number, a: number, durationS: number): KinematicsResult {
  const safeU = Math.max(0, Math.min(40, u));
  const safeA = Math.max(-10, Math.min(15, a));
  const safeT = Math.max(1, Math.min(20, durationS));

  const points: KinematicsPoint[] = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = (safeT * i) / steps;
    const v = safeU + safeA * t;
    const s = safeU * t + 0.5 * safeA * t * t;
    points.push({
      t: Number(t.toFixed(2)),
      s: Number(s.toFixed(2)),
      v: Number(v.toFixed(2)),
    });
  }

  const finalV = safeU + safeA * safeT;
  const displacement = safeU * safeT + 0.5 * safeA * safeT * safeT;

  return {
    initialVelocityMs: safeU,
    accelerationMs2: safeA,
    durationS: safeT,
    finalVelocityMs: Number(finalV.toFixed(2)),
    displacementM: Number(displacement.toFixed(2)),
    averageVelocityMs: Number(((safeU + finalV) / 2).toFixed(2)),
    points,
  };
}

export interface SoundWaveResult {
  frequencyHz: number;
  amplitudeMm: number;
  speedMs: number;
  wavelengthM: number;
  timePeriodMs: number;
  pitchLabel: 'Low Pitch' | 'Mid Pitch' | 'High Pitch' | 'Ultrasonic';
  loudnessLabel: 'Soft' | 'Moderate' | 'Loud';
}

export function calculateSoundWave(frequencyHz: number, amplitudeMm: number, speedMs: number): SoundWaveResult {
  const f = Math.max(20, Math.min(25000, frequencyHz));
  const amp = Math.max(1, Math.min(10, amplitudeMm));
  const v = Math.max(100, Math.min(6000, speedMs));

  const wavelength = v / f;
  const periodMs = (1 / f) * 1000;
  const pitchLabel = f > 20000 ? 'Ultrasonic' : f < 300 ? 'Low Pitch' : f < 1500 ? 'Mid Pitch' : 'High Pitch';
  const loudnessLabel = amp <= 3 ? 'Soft' : amp <= 7 ? 'Moderate' : 'Loud';

  return {
    frequencyHz: f,
    amplitudeMm: amp,
    speedMs: v,
    wavelengthM: Number(wavelength.toFixed(4)),
    timePeriodMs: Number(periodMs.toFixed(3)),
    pitchLabel,
    loudnessLabel,
  };
}
