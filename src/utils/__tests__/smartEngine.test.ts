import { describe, expect, it } from 'vitest';
import { SUBJECTS_DATA } from '../../data/curriculumData';
import { CLEAN_RESET_STATE, DEMO_INITIAL_STATE } from '../../hooks/useProgressStore';
import { computeSelfAnalysis, evaluateQuickMath, scoreFuzzyMatch } from '../smartEngine';

describe('Smart Search Math Quick-Evaluator', () => {
  it('evaluates basic arithmetic and operator precedence accurately', () => {
    expect(evaluateQuickMath('2 + 3 * 4')?.value).toBe(14);
    expect(evaluateQuickMath('(2 + 3) * 4')?.value).toBe(20);
    expect(evaluateQuickMath('= 2^5 - 12')?.value).toBe(20);
  });

  it('supports scientific trig (degrees) and square roots', () => {
    expect(evaluateQuickMath('sin(30) * 12')?.value).toBeCloseTo(6, 5);
    expect(evaluateQuickMath('cos(90)')?.value).toBe(0);
    expect(evaluateQuickMath('sqrt(144) + 5')?.value).toBe(17);
  });

  it('safely rejects non-math strings and division by zero', () => {
    expect(evaluateQuickMath('snell law refraction')).toBeNull();
    expect(evaluateQuickMath('10 / 0')).toBeNull();
    expect(evaluateQuickMath('alert(1)')).toBeNull();
  });
});

describe('Smart Search Fuzzy Matcher', () => {
  it('ranks exact and prefix matches above partial or subsequence matches', () => {
    const exact = scoreFuzzyMatch('snell', ['Snell', 'Optics refraction']);
    const prefix = scoreFuzzyMatch('snell', ['Snell’s Law Lab', 'Physics']);
    const multiToken = scoreFuzzyMatch('bohr atom', ['Atomic Structure (Bohr)', 'Chemistry']);
    const fuzzy = scoreFuzzyMatch('snl', ['Snell’s Law Lab', 'Physics']);
    const miss = scoreFuzzyMatch('photosynthesis', ['Snell’s Law Lab', 'Physics']);

    expect(exact).toBeGreaterThan(prefix);
    expect(prefix).toBeGreaterThan(multiToken);
    expect(multiToken).toBeGreaterThan(fuzzy);
    expect(fuzzy).toBeGreaterThan(0);
    expect(miss).toBe(0);
  });
});

describe('Deterministic Student Self-Analysis Engine', () => {
  it('computes accurate readiness metrics and identifies mistake clusters on demo data', () => {
    const report = computeSelfAnalysis(DEMO_INITIAL_STATE, SUBJECTS_DATA, 31, 18);
    expect(report.readinessScore).toBeGreaterThan(0);
    expect(report.readinessScore).toBeLessThanOrEqual(100);
    expect(report.subjectMetrics).toHaveLength(SUBJECTS_DATA.length);
    expect(report.mistakeClusters.length).toBeGreaterThan(0);
    expect(report.mistakeClusters[0].topic).toBe('Gas Laws');
    expect(report.nextBestAction.actionType).toBe('practice');
  });

  it('handles clean zero-progress state safely without NaN', () => {
    const report = computeSelfAnalysis(CLEAN_RESET_STATE, SUBJECTS_DATA, 31, 18);
    expect(report.readinessScore).toBe(0);
    expect(report.readinessTier).toBe('Emerging Explorer');
    expect(report.quizAccuracyPct).toBe(0);
    expect(report.mistakeClusters).toHaveLength(0);
  });
});
