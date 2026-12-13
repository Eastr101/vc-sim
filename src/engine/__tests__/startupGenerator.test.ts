import { describe, it, expect } from 'vitest';
import { Rng } from '../rng';
import { applyNoise, generateStartups } from '../sim/startupGenerator';

describe('noise rule', () => {
  it('worked example: true MRR $50,000, sigma 20%', () => {
    expect(applyNoise(50_000, 0.2, 1.5, 'relative')).toBeCloseTo(65_000, 6);
    expect(applyNoise(50_000, 0.2, -0.5, 'relative')).toBeCloseTo(45_000, 6);
  });

  it('scores on a 0-1 scale get additive noise, clamped to 0-1', () => {
    expect(applyNoise(0.6, 0.2, 1, 'score')).toBeCloseTo(0.8, 10);
    expect(applyNoise(0.9, 0.2, 2, 'score')).toBe(1);
    expect(applyNoise(0.1, 0.2, -2, 'score')).toBe(0);
  });
});

describe('seeded RNG', () => {
  it('same seed gives the same sequence', () => {
    const a = new Rng(42);
    const b = new Rng(42);
    for (let i = 0; i < 10; i++) expect(a.next()).toBe(b.next());
  });
});

describe('startup generator', () => {
  it('same seed gives identical startups', () => {
    expect(generateStartups(new Rng(123), 20)).toEqual(generateStartups(new Rng(123), 20));
  });

  it('different seeds give different startups', () => {
    expect(generateStartups(new Rng(1), 5)).not.toEqual(generateStartups(new Rng(2), 5));
  });

  it('true quality varies across startups', () => {
    const q = generateStartups(new Rng(7), 200).map((s) => s.trueQuality);
    expect(Math.min(...q)).toBeLessThan(0.15);
    expect(Math.max(...q)).toBeGreaterThan(0.8);
    const mean = q.reduce((a, b) => a + b, 0) / q.length;
    expect(mean).toBeGreaterThan(0.3); // skewed low: most startups are mediocre
    expect(mean).toBeLessThan(0.5);
  });

  it('observed MRR is unbiased: on average close to true MRR', () => {
    const s = generateStartups(new Rng(99), 1000).filter((x) => x.traction.mrr.trueValue > 0);
    const avgRatio = s.reduce((sum, x) => sum + x.traction.mrr.observed / x.traction.mrr.trueValue, 0) / s.length;
    expect(avgRatio).toBeGreaterThan(0.97);
    expect(avgRatio).toBeLessThan(1.03);
  });

  it('observed values differ from true values (noise is applied)', () => {
    const s = generateStartups(new Rng(5), 10);
    expect(s.some((x) => x.traction.mrr.observed !== x.traction.mrr.trueValue)).toBe(true);
  });

  it('higher quality startups grow faster on average', () => {
    const s = generateStartups(new Rng(11), 400);
    const avg = (xs: typeof s) => xs.reduce((a, x) => a + x.traction.monthlyGrowth.trueValue, 0) / xs.length;
    const top = s.filter((x) => x.trueQuality > 0.6);
    const bottom = s.filter((x) => x.trueQuality < 0.3);
    expect(avg(top)).toBeGreaterThan(avg(bottom));
  });

  it('every field is in a sensible range', () => {
    for (const x of generateStartups(new Rng(3), 300)) {
      expect(x.trueQuality).toBeGreaterThanOrEqual(0);
      expect(x.trueQuality).toBeLessThanOrEqual(1);
      expect(x.roundSize).toBeGreaterThan(0);
      expect(Number.isInteger(x.roundSize)).toBe(true);
      expect(x.traction.mrr.observed).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(x.traction.mrr.observed)).toBe(true);
      expect(x.traction.monthlyBurn.trueValue).toBeGreaterThan(0);
      expect(x.traction.runwayMonths.trueValue).toBeGreaterThan(0);
      for (const m of [x.traction.retention, x.market.competition, x.market.timing, ...Object.values(x.founders)]) {
        expect(m.trueValue).toBeGreaterThanOrEqual(0);
        expect(m.trueValue).toBeLessThanOrEqual(1);
        expect(m.observed).toBeGreaterThanOrEqual(0);
        expect(m.observed).toBeLessThanOrEqual(1);
      }
    }
  });
});
