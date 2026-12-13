import { describe, expect, it } from 'vitest';
import {
  calculateCalorimetry,
  calculateCircuit,
  calculateKinematics,
  calculatePlaneMirror,
  calculateRefraction,
  calculateSoundWave,
  calculateSphericalMirror,
  calculateThinLens,
} from '../physicsEngine';
import {
  CHEMICAL_EQUATIONS,
  calculateBohrAtom,
  calculateChromatographyRf,
  calculateElectrolysis,
  calculateGasLaw,
  verifyEquationBalance,
} from '../chemistryEngine';
import {
  calculateMicroscope,
  calculatePhotosynthesis,
} from '../biologyEngine';
import {
  calculateCoordinateGeometry,
  calculateMensuration,
  calculateQuadratic,
  calculateStatistics,
  calculateTriangle,
  calculateTrigonometry,
} from '../mathEngine';
import {
  convertNumberBase,
  evaluateArduinoLogic,
  evaluateLogicGate,
  runRestrictedPython,
} from '../csRoboticsEngine';

describe('Physics Deterministic Engine', () => {
  it('verifies laws of reflection on a plane mirror', () => {
    const res = calculatePlaneMirror(35, 20);
    expect(res.angleOfIncidence).toBe(35);
    expect(res.angleOfReflection).toBe(35);
    expect(res.angleWithMirror).toBe(55);
    expect(res.deviationAngle).toBe(110);
    expect(res.imageDistanceCm).toBe(20);
    expect(res.lateralInversion).toBe(true);
  });

  it('computes spherical mirror equations under New Cartesian Sign Convention', () => {
    // Concave mirror with f = -15 cm, u = -30 cm (at C) -> v = -30 cm, m = -1, Real & Inverted, Same Size
    const atC = calculateSphericalMirror('concave', 30, 15, 4);
    expect(atC.v).toBe(-30);
    expect(atC.magnification).toBe(-1);
    expect(atC.nature).toBe('Real');
    expect(atC.orientation).toBe('Inverted');
    expect(atC.size).toBe('Same Size');

    // Concave mirror with object at focus -> image at infinity
    const atF = calculateSphericalMirror('concave', 15, 15);
    expect(atF.v).toBeNull();
    expect(atF.nature).toBe('At Infinity');

    // Concave mirror with u = -10, f = -15 -> virtual, erect, magnified (v = +30, m = +3)
    const virtualConcave = calculateSphericalMirror('concave', 10, 15);
    expect(virtualConcave.v).toBe(30);
    expect(virtualConcave.magnification).toBe(3);
    expect(virtualConcave.nature).toBe('Virtual');
    expect(virtualConcave.orientation).toBe('Erect');

    // Convex mirror always produces virtual, erect, diminished image
    const convex = calculateSphericalMirror('convex', 20, 15);
    expect(convex.nature).toBe('Virtual');
    expect(convex.orientation).toBe('Erect');
    expect(convex.size).toBe('Diminished');
  });

  it('verifies Snell’s Law, critical angle, and Total Internal Reflection', () => {
    const airToGlass = calculateRefraction(30, 1.0, 1.5);
    expect(airToGlass.isTotalInternalReflection).toBe(false);
    expect(airToGlass.refractedAngleDeg).toBeCloseTo(19.47, 1);
    expect(airToGlass.criticalAngleDeg).toBeNull();

    const glassToAirTir = calculateRefraction(50, 1.5, 1.0);
    expect(glassToAirTir.criticalAngleDeg).toBeCloseTo(41.81, 1);
    expect(glassToAirTir.isTotalInternalReflection).toBe(true);
    expect(glassToAirTir.refractedAngleDeg).toBeNull();
  });

  it('verifies thin lens formula and Dioptre power', () => {
    // Convex lens f = +20 cm -> P = +5 D; u = -40 cm -> v = +40 cm, m = -1
    const convex = calculateThinLens('convex', 40, 20);
    expect(convex.powerDioptre).toBe(5);
    expect(convex.v).toBe(40);
    expect(convex.magnification).toBe(-1);
    expect(convex.nature).toBe('Real');

    // Concave lens f = -25 cm -> P = -4 D; always virtual & diminished
    const concave = calculateThinLens('concave', 25, 25);
    expect(concave.powerDioptre).toBe(-4);
    expect(concave.v).toBe(-12.5);
    expect(concave.nature).toBe('Virtual');
    expect(concave.orientation).toBe('Erect');
  });

  it('verifies series, parallel, and open-switch Ohm’s Law circuits', () => {
    const series = calculateCircuit('series', 12, 4, 8, true);
    expect(series.equivalentResistanceOhm).toBe(12);
    expect(series.totalCurrentA).toBe(1);
    expect(series.v1V).toBe(4);
    expect(series.v2V).toBe(8);
    expect(series.totalPowerW).toBe(12);

    const parallel = calculateCircuit('parallel', 12, 6, 6, true);
    expect(parallel.equivalentResistanceOhm).toBe(3);
    expect(parallel.totalCurrentA).toBe(4);
    expect(parallel.i1A).toBe(2);
    expect(parallel.i2A).toBe(2);

    const open = calculateCircuit('series', 12, 4, 8, false);
    expect(open.totalCurrentA).toBe(0);
    expect(open.totalPowerW).toBe(0);
  });

  it('verifies calorimetry conservation of heat', () => {
    // Equal masses of water at 80°C and 20°C -> equilibrium at 50°C
    const res = calculateCalorimetry(1, 4200, 80, 1, 4200, 20);
    expect(res.equilibriumTempC).toBe(50);
    expect(res.heatTransferredJ).toBe(126000);
  });

  it('verifies kinematics equations of motion and sound wave v = fλ', () => {
    const kin = calculateKinematics(10, 2, 5);
    expect(kin.finalVelocityMs).toBe(20);
    expect(kin.displacementM).toBe(75);
    expect(kin.averageVelocityMs).toBe(15);

    const sound = calculateSoundWave(340, 5, 340);
    expect(sound.wavelengthM).toBe(1);
    expect(sound.pitchLabel).toBe('Mid Pitch');
    expect(sound.loudnessLabel).toBe('Moderate');
  });
});

describe('Chemistry Deterministic Engine', () => {
  it('computes ICSE Bohr shell configurations (2, 8, 8, 2) and ionic charge', () => {
    const sodium = calculateBohrAtom(11, 12, 11);
    expect(sodium.symbol).toBe('Na');
    expect(sodium.shells).toEqual([2, 8, 1]);
    expect(sodium.valency).toBe(1);
    expect(sodium.ionType).toBe('Neutral Atom');

    const chloride = calculateBohrAtom(17, 18, 18);
    expect(chloride.netCharge).toBe(-1);
    expect(chloride.ionType).toBe('Anion');
    expect(chloride.shells).toEqual([2, 8, 8]);

    const calcium = calculateBohrAtom(20, 20, 20);
    expect(calcium.shells).toEqual([2, 8, 8, 2]);
    expect(calcium.massNumber).toBe(40);
  });

  it('verifies chemical equation balancing and lowest integer ratio', () => {
    const water = CHEMICAL_EQUATIONS[0]; // H2 + O2 -> H2O
    expect(verifyEquationBalance(water, [2, 1, 2]).isBalanced).toBe(true);
    expect(verifyEquationBalance(water, [2, 1, 2]).isLowestRatio).toBe(true);
    expect(verifyEquationBalance(water, [4, 2, 4]).isBalanced).toBe(true);
    expect(verifyEquationBalance(water, [4, 2, 4]).isLowestRatio).toBe(false);
    expect(verifyEquationBalance(water, [1, 1, 1]).isBalanced).toBe(false);
  });

  it('models electrolysis 2:1 H2:O2 volume ratio for water and 1:1 for brine', () => {
    const water = calculateElectrolysis('acidified_water', 6, 10);
    expect(water.isActive).toBe(true);
    expect(water.cathodeVolumeMl).toBeCloseTo(water.anodeVolumeMl * 2, 1);

    const inactive = calculateElectrolysis('acidified_water', 1.0, 10);
    expect(inactive.isActive).toBe(false);
    expect(inactive.cathodeVolumeMl).toBe(0);

    const brine = calculateElectrolysis('brine', 6, 10);
    expect(brine.cathodeVolumeMl).toBe(brine.anodeVolumeMl);
  });

  it('verifies Boyle’s Law, Charles’s Law in Kelvin, and Chromatography Rf', () => {
    const boyle = calculateGasLaw('boyle', 2, 6, 25, 4, 25);
    expect(boyle.v2L).toBe(3);
    expect(boyle.pvConstant).toBe(12);

    const charles = calculateGasLaw('charles', 1, 5, 0, 1, 273.15);
    expect(charles.v2L).toBeCloseTo(10, 1);

    expect(calculateChromatographyRf(4.5, 9.0)).toBe(0.5);
  });
});

describe('Biology Deterministic Engine', () => {
  it('identifies photosynthesis limiting factors and enzyme denaturation at high temp', () => {
    const dark = calculatePhotosynthesis(5, 400, 28);
    expect(dark.limitingFactor).toBe('Light Intensity');

    const denatured = calculatePhotosynthesis(80, 500, 45);
    expect(denatured.limitingFactor).toBe('Enzyme Denaturation (High Temp)');
    expect(denatured.stomaState).toBe('Closed (Heat Stress)');
    expect(denatured.photosynthesisRate).toBeLessThan(20);
  });

  it('calculates compound microscope total magnification', () => {
    const highPower = calculateMicroscope(10, 40);
    expect(highPower.totalMagnification).toBe(400);
    expect(highPower.fieldOfViewMm).toBeCloseTo(0.45, 2);
  });
});

describe('Mathematics Deterministic Engine', () => {
  it('computes coordinate geometry distance, midpoint, section formula, and vertical lines', () => {
    const seg = calculateCoordinateGeometry(0, 0, 3, 4, 1, 1);
    expect(seg.distance).toBe(5);
    expect(seg.midpoint).toEqual({ x: 1.5, y: 2 });
    expect(seg.slope).toBeCloseTo(1.333, 2);

    const vertical = calculateCoordinateGeometry(4, 1, 4, 9);
    expect(vertical.slope).toBeNull();
    expect(vertical.equation).toBe('x = 4');
  });

  it('solves quadratic equations and classifies discriminant', () => {
    const twoRoots = calculateQuadratic(1, -5, 6);
    expect(twoRoots.discriminant).toBe(1);
    expect(twoRoots.roots).toEqual([2, 3]);
    expect(twoRoots.natureOfRoots).toBe('Two Distinct Real Roots');

    const equalRoots = calculateQuadratic(1, -4, 4);
    expect(equalRoots.discriminant).toBe(0);
    expect(equalRoots.roots).toEqual([2]);

    const complexRoots = calculateQuadratic(1, 1, 5);
    expect(complexRoots.roots).toEqual([]);
    expect(complexRoots.natureOfRoots).toBe('No Real Roots (Complex)');
  });

  it('verifies trigonometry identity, mensuration, statistics, and Heron triangle geometry', () => {
    const trig = calculateTrigonometry(30, 10);
    expect(trig.sin).toBeCloseTo(0.5, 3);
    expect(trig.opposite).toBeCloseTo(5, 2);
    expect(trig.identityCheck).toBe(1);

    const cone = calculateMensuration('cone', 3, 4);
    expect(cone.slantHeight).toBe(5);
    expect(cone.volume).toBeCloseTo((1 / 3) * Math.PI * 9 * 4, 1);

    const stats = calculateStatistics([10, 20, 20, 30, 40]);
    expect(stats.mean).toBe(24);
    expect(stats.median).toBe(20);
    expect(stats.mode).toEqual([20]);
    expect(stats.range).toBe(30);

    const rightTri = calculateTriangle(3, 4, 5);
    expect(rightTri.valid).toBe(true);
    expect(rightTri.area).toBe(6);
    expect(rightTri.classification).toBe('Scalene, Right-angled');

    const invalidTri = calculateTriangle(1, 2, 10);
    expect(invalidTri.valid).toBe(false);
  });
});

describe('CS, Logic Gates, Base Conversion & Restricted Python Engine', () => {
  it('evaluates all 7 digital logic gates accurately', () => {
    expect(evaluateLogicGate('AND', 1, 1)).toBe(1);
    expect(evaluateLogicGate('AND', 1, 0)).toBe(0);
    expect(evaluateLogicGate('OR', 0, 1)).toBe(1);
    expect(evaluateLogicGate('NOT', 1, 0)).toBe(0);
    expect(evaluateLogicGate('NAND', 1, 1)).toBe(0);
    expect(evaluateLogicGate('NOR', 0, 0)).toBe(1);
    expect(evaluateLogicGate('XOR', 1, 0)).toBe(1);
    expect(evaluateLogicGate('XNOR', 1, 1)).toBe(1);
  });

  it('converts decimal to binary, octal, and hexadecimal with division steps', () => {
    const res = convertNumberBase(42);
    expect(res.binary).toBe('101010');
    expect(res.octal).toBe('52');
    expect(res.hexadecimal).toBe('2A');
    expect(res.binarySteps.length).toBe(6);
  });

  it('evaluates Arduino/ESP32 sensor thresholds deterministically', () => {
    const alertState = evaluateArduinoLogic({
      distanceCm: 10,
      temperatureC: 35,
      lightLux: 100,
      distanceThresholdCm: 25,
      tempThresholdC: 28,
      lightThresholdLux: 300,
    });
    expect(alertState.obstacleLedOn).toBe(true);
    expect(alertState.buzzerOn).toBe(true);
    expect(alertState.servoAngleDeg).toBe(90);
    expect(alertState.coolingFanPwm).toBeGreaterThan(0);
    expect(alertState.streetLightOn).toBe(true);
  });

  it('executes restricted educational Python safely without eval and catches errors', () => {
    const loopRun = runRestrictedPython(`
total = 0
for i in range(1, 6):
    total += i
print("Sum:", total)
`);
    expect(loopRun.error).toBeNull();
    expect(loopRun.output).toEqual(['Sum: 15']);
    expect(loopRun.variables.total).toBe(15);

    const divZero = runRestrictedPython('x = 10 / 0');
    expect(divZero.error).toContain('ZeroDivisionError');
  });
});
