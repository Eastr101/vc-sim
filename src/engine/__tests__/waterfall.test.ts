import { describe, it, expect } from 'vitest';
import type { CapTable } from '../finance/capTable';
import { exitWaterfall } from '../finance/waterfall';

const table: CapTable = {
  holders: [
    { name: 'Founders', kind: 'common', shares: 7_000_000 },
    { name: 'Employees', kind: 'common', shares: 1_000_000 },
    { name: 'Series A', kind: 'preferred', shares: 2_000_000 },
  ],
};
const prefs = [{ holder: 'Series A', preference: 2_000_000 }];

const paid = (r: ReturnType<typeof exitWaterfall>, name: string) => r.payouts.find((p) => p.name === name)!;

describe('exit waterfall, 1x non-participating', () => {
  it('$5M exit: Series A takes its $2M preference, common splits $3M', () => {
    const r = exitWaterfall({ capTable: table, preferences: prefs, exitValue: 5_000_000 });
    expect(paid(r, 'Series A').amount).toBe(2_000_000);
    expect(paid(r, 'Series A').choice).toBe('preference');
    expect(paid(r, 'Founders').amount).toBe(2_625_000);
    expect(paid(r, 'Employees').amount).toBe(375_000);
  });

  it('$50M exit: Series A converts and takes 20% = $10M', () => {
    const r = exitWaterfall({ capTable: table, preferences: prefs, exitValue: 50_000_000 });
    expect(paid(r, 'Series A').amount).toBe(10_000_000);
    expect(paid(r, 'Series A').choice).toBe('converted');
    expect(paid(r, 'Founders').amount).toBe(35_000_000);
    expect(paid(r, 'Employees').amount).toBe(5_000_000);
  });

  it('$10M exit: indifferent, Series A gets $2M either way', () => {
    const r = exitWaterfall({ capTable: table, preferences: prefs, exitValue: 10_000_000 });
    expect(paid(r, 'Series A').amount).toBe(2_000_000);
    expect(paid(r, 'Founders').amount).toBe(7_000_000);
  });

  it('$1M exit below the preference: Series A takes everything', () => {
    const r = exitWaterfall({ capTable: table, preferences: prefs, exitValue: 1_000_000 });
    expect(paid(r, 'Series A').amount).toBe(1_000_000);
    expect(paid(r, 'Founders').amount).toBe(0);
  });

  it('unallocated pool shares get nothing', () => {
    const withPool: CapTable = {
      holders: [...table.holders, { name: 'Option pool', kind: 'pool', shares: 500_000 }],
    };
    const r = exitWaterfall({ capTable: withPool, preferences: prefs, exitValue: 50_000_000 });
    expect(paid(r, 'Option pool').amount).toBe(0);
    expect(paid(r, 'Series A').amount).toBe(10_000_000);
  });

  it('payouts always add up to the exit value in whole dollars', () => {
    const r = exitWaterfall({ capTable: table, preferences: prefs, exitValue: 33_333_333 });
    const sum = r.payouts.reduce((s, p) => s + p.amount, 0);
    expect(sum).toBe(33_333_333);
    r.payouts.forEach((p) => expect(Number.isInteger(p.amount)).toBe(true));
  });
});

describe('exit waterfall, two pari passu series', () => {
  // Seed: 1M shares, $1M preference ($1/share). Series A: 2M shares, $4M preference ($2/share).
  const twoSeries: CapTable = {
    holders: [
      { name: 'Founders', kind: 'common', shares: 7_000_000 },
      { name: 'Seed', kind: 'preferred', shares: 1_000_000 },
      { name: 'Series A', kind: 'preferred', shares: 2_000_000 },
    ],
  };
  const twoPrefs = [
    { holder: 'Seed', preference: 1_000_000 },
    { holder: 'Series A', preference: 4_000_000 },
  ];

  it('below total preferences, split pro rata to preference amounts', () => {
    const r = exitWaterfall({ capTable: twoSeries, preferences: twoPrefs, exitValue: 2_500_000 });
    expect(paid(r, 'Seed').amount).toBe(500_000);
    expect(paid(r, 'Series A').amount).toBe(2_000_000);
    expect(paid(r, 'Founders').amount).toBe(0);
  });

  it('$15M exit: Seed converts, Series A keeps its preference', () => {
    const r = exitWaterfall({ capTable: twoSeries, preferences: twoPrefs, exitValue: 15_000_000 });
    expect(paid(r, 'Series A').amount).toBe(4_000_000);
    expect(paid(r, 'Series A').choice).toBe('preference');
    expect(paid(r, 'Seed').choice).toBe('converted');
    expect(paid(r, 'Seed').amount).toBe(1_375_000); // (15M - 4M) / 8M shares x 1M
    expect(paid(r, 'Founders').amount).toBe(9_625_000);
  });

  it('$30M exit: both convert, everyone shares $3/share', () => {
    const r = exitWaterfall({ capTable: twoSeries, preferences: twoPrefs, exitValue: 30_000_000 });
    expect(paid(r, 'Seed').amount).toBe(3_000_000);
    expect(paid(r, 'Series A').amount).toBe(6_000_000);
    expect(paid(r, 'Founders').amount).toBe(21_000_000);
  });
});
