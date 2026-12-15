import { describe, it, expect } from 'vitest';
import { combineReadings, metricRange, getMetric } from '../sim/diligence';
import { newGame, decideOnDeal, doDiligence, advanceMonth, TIME_BLOCKS_PER_MONTH } from '../game';
import { DILIGENCE_ACTIONS } from '../../data/diligence';

describe('combineReadings (inverse-variance weighting)', () => {
  it('worked example: deck $50k at 20% noise + review $40k at 10% noise', () => {
    const r = combineReadings({ value: 50_000, sigma: 0.2 }, { value: 40_000, sigma: 0.1 });
    expect(r.steps.priorWeight).toBeCloseTo(25);
    expect(r.steps.readingWeight).toBeCloseTo(100);
    expect(r.value).toBeCloseTo(42_000);
    expect(r.sigma).toBeCloseTo(0.0894, 4);
  });

  it('two equally noisy readings: simple average, noise falls by √2', () => {
    const r = combineReadings({ value: 0.6, sigma: 0.1 }, { value: 0.4, sigma: 0.1 });
    expect(r.value).toBeCloseTo(0.5);
    expect(r.sigma).toBeCloseTo(0.1 / Math.SQRT2);
  });

  it('combined noise is always below both inputs', () => {
    const r = combineReadings({ value: 1, sigma: 0.3 }, { value: 1, sigma: 0.25 });
    expect(r.sigma).toBeLessThan(0.25);
  });
});

describe('metricRange (estimate ± 2σ)', () => {
  it('relative metric: $100k at 10% noise is $80k to $120k', () => {
    const r = metricRange({ trueValue: 0, observed: 100_000, sigma: 0.1, kind: 'relative' });
    expect(r.low).toBeCloseTo(80_000);
    expect(r.high).toBeCloseTo(120_000);
  });

  it('relative metric never goes below zero', () => {
    expect(metricRange({ trueValue: 0, observed: 100, sigma: 0.6, kind: 'relative' }).low).toBe(0);
  });

  it('score: 0.9 ± 0.2 is clamped to 0.7 to 1', () => {
    const r = metricRange({ trueValue: 0, observed: 0.9, sigma: 0.1, kind: 'score' });
    expect(r.low).toBeCloseTo(0.7);
    expect(r.high).toBe(1);
  });
});

describe('diligence in the game', () => {
  const setup = () => {
    const g = newGame(42);
    const id = g.deals[0].id;
    return { g: decideOnDeal(g, id, 'meeting'), id };
  };

  it('a new game starts with a full month of time blocks', () => {
    expect(newGame(1).timeBlocks).toBe(TIME_BLOCKS_PER_MONTH);
  });

  it('costs time blocks and narrows noise on every metric it covers', () => {
    const { g, id } = setup();
    const action = DILIGENCE_ACTIONS.find((a) => a.id === 'customerCalls')!;
    const after = doDiligence(g, id, action.id);
    expect(after.timeBlocks).toBe(g.timeBlocks - action.blocks);
    const before = g.deals.find((d) => d.id === id)!;
    const now = after.deals.find((d) => d.id === id)!;
    for (const path of action.metrics) {
      expect(getMetric(now.startup, path).sigma).toBeLessThan(getMetric(before.startup, path).sigma);
    }
    expect(now.diligenceDone).toEqual(['customerCalls']);
  });

  it('repeating an action keeps narrowing, by less each time', () => {
    const { g, id } = setup();
    const sig = (s: typeof g) => getMetric(s.deals.find((d) => d.id === id)!.startup, 'traction.retention').sigma;
    const s1 = doDiligence(g, id, 'customerCalls');
    const s2 = doDiligence(s1, id, 'customerCalls');
    expect(sig(g) - sig(s1)).toBeGreaterThan(sig(s1) - sig(s2));
    expect(sig(s2)).toBeLessThan(sig(s1));
  });

  it('is refused without enough blocks, or on a deal with no meeting', () => {
    const { g, id } = setup();
    expect(() => doDiligence({ ...g, timeBlocks: 1 }, id, 'customerCalls')).toThrow();
    const other = g.deals[1].id;
    expect(() => doDiligence(g, other, 'customerCalls')).toThrow();
  });

  it('never changes the hidden true values, and is reproducible', () => {
    const { g, id } = setup();
    const a = doDiligence(g, id, 'marketSizing');
    expect(a.deals.find((d) => d.id === id)!.startup.trueQuality).toBe(g.deals[0].startup.trueQuality);
    expect(getMetric(a.deals[0].startup, 'market.size').trueValue).toBe(getMetric(g.deals[0].startup, 'market.size').trueValue);
    expect(doDiligence(g, id, 'marketSizing')).toEqual(a);
  });
});

describe('advanceMonth', () => {
  it('refills blocks, brings new pitches and keeps only deals you met', () => {
    const g0 = newGame(42);
    const kept = g0.deals[0].id;
    const g1 = doDiligence(decideOnDeal(g0, kept, 'meeting'), kept, 'technicalReview');
    const g2 = advanceMonth(g1);
    expect(g2.month).toBe(2);
    expect(g2.timeBlocks).toBe(TIME_BLOCKS_PER_MONTH);
    expect(g2.deals.find((d) => d.id === kept)?.diligenceDone).toEqual(['technicalReview']);
    expect(g2.deals.filter((d) => d.month === 1)).toHaveLength(1);
    expect(g2.deals.some((d) => d.id.startsWith('m2-'))).toBe(true);
    expect(advanceMonth(g1)).toEqual(g2);
  });
});
