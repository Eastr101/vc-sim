import { describe, it, expect } from 'vitest';
import { totalShares, ownership, type CapTable } from '../finance/capTable';
import { pricedRound } from '../finance/pricedRound';

const founders7m: CapTable = {
  holders: [
    { name: 'Founder A', kind: 'common', shares: 3_500_000 },
    { name: 'Founder B', kind: 'common', shares: 3_500_000 },
  ],
};

describe('cap table basics', () => {
  it('totals shares and computes ownership as decimals', () => {
    expect(totalShares(founders7m)).toBe(7_000_000);
    const own = ownership(founders7m);
    expect(own[0]).toEqual({ name: 'Founder A', kind: 'common', shares: 3_500_000, pct: 0.5 });
  });
});

describe('priced round with option pool shuffle', () => {
  // Worked example: $2M at $8M pre, 10% post-money unallocated pool, founders hold 7M shares.
  const result = pricedRound({
    capTable: founders7m,
    preMoney: 8_000_000,
    investment: 2_000_000,
    investorName: 'Series A',
    targetPoolPct: 0.1,
  });

  it('creates the pool before the money (1M new pool shares)', () => {
    expect(result.newPoolShares).toBe(1_000_000);
  });

  it('prices the round on fully diluted pre-money shares including the pool', () => {
    expect(result.pricePerShare).toBe(1.0);
    expect(result.investorShares).toBe(2_000_000);
    expect(result.postMoney).toBe(10_000_000);
  });

  it('leaves founders with 70%, investor 20%, pool 10%', () => {
    const own = ownership(result.capTable);
    const pct = (name: string) => own.find((h) => h.name === name)!.pct;
    expect(pct('Founder A') + pct('Founder B')).toBeCloseTo(0.7, 10);
    expect(pct('Series A')).toBeCloseTo(0.2, 10);
    expect(pct('Option pool')).toBeCloseTo(0.1, 10);
    expect(totalShares(result.capTable)).toBe(10_000_000);
  });

  it('reports the effective pre-money of $7M (headline $8M minus the $1M pool)', () => {
    expect(result.effectivePreMoney).toBe(7_000_000);
  });

  it('shows the maths as labelled steps', () => {
    const labels = result.steps.map((s) => s.label);
    expect(labels).toContain('Price per share');
    expect(labels).toContain('New option pool shares');
  });

  it('does not change the input cap table', () => {
    expect(totalShares(founders7m)).toBe(7_000_000);
  });
});

describe('priced round edge cases', () => {
  it('with no pool requirement, price is pre-money / existing shares (rounded to $0.0001)', () => {
    const r = pricedRound({
      capTable: founders7m,
      preMoney: 8_000_000,
      investment: 2_000_000,
      investorName: 'Series A',
      targetPoolPct: 0,
    });
    expect(r.newPoolShares).toBe(0);
    expect(r.pricePerShare).toBe(1.1429); // 8M / 7M = 1.142857...
    expect(r.investorShares).toBe(1_749_934); // floor(2M / 1.1429)
    expect(r.effectivePreMoney).toBeCloseTo(8_000_300, 0); // 7M x 1.1429 (rounding)
  });

  it('counts an existing unallocated pool towards the target and only tops it up', () => {
    const table: CapTable = {
      holders: [
        { name: 'Founders', kind: 'common', shares: 6_500_000 },
        { name: 'Option pool', kind: 'pool', shares: 500_000 },
      ],
    };
    const r = pricedRound({
      capTable: table,
      preMoney: 8_000_000,
      investment: 2_000_000,
      investorName: 'Series A',
      targetPoolPct: 0.1,
    });
    // Post shares = 6.5M / 0.7 = 9,285,714.3; pool target 928,571; top-up 428,571
    expect(r.newPoolShares).toBe(428_571);
    const own = ownership(r.capTable);
    expect(own.filter((h) => h.kind === 'pool')).toHaveLength(1);
    expect(own.find((h) => h.kind === 'pool')!.pct).toBeCloseTo(0.1, 3);
    expect(own.find((h) => h.name === 'Series A')!.pct).toBeCloseTo(0.2, 3);
  });

  it('adds no pool shares if the existing pool already meets the target', () => {
    const table: CapTable = {
      holders: [
        { name: 'Founders', kind: 'common', shares: 6_000_000 },
        { name: 'Option pool', kind: 'pool', shares: 1_500_000 },
      ],
    };
    const r = pricedRound({
      capTable: table,
      preMoney: 7_500_000,
      investment: 2_500_000,
      investorName: 'Series A',
      targetPoolPct: 0.1,
    });
    expect(r.newPoolShares).toBe(0);
    expect(r.pricePerShare).toBe(1.0);
    expect(r.investorShares).toBe(2_500_000);
  });

  it('dilutes an earlier seed investor pro rata with the founders', () => {
    const table: CapTable = {
      holders: [
        { name: 'Founders', kind: 'common', shares: 6_000_000 },
        { name: 'Seed', kind: 'preferred', shares: 1_000_000 },
      ],
    };
    const r = pricedRound({
      capTable: table,
      preMoney: 8_000_000,
      investment: 2_000_000,
      investorName: 'Series A',
      targetPoolPct: 0.1,
    });
    const own = ownership(r.capTable);
    expect(own.find((h) => h.name === 'Seed')!.pct).toBeCloseTo(0.1, 10); // 1/7 of 70%
    expect(own.find((h) => h.name === 'Founders')!.pct).toBeCloseTo(0.6, 10);
  });

  it('rejects impossible terms', () => {
    expect(() =>
      pricedRound({
        capTable: founders7m,
        preMoney: 1_000_000,
        investment: 9_000_000,
        investorName: 'Series A',
        targetPoolPct: 0.2,
      }),
    ).toThrow();
  });
});
