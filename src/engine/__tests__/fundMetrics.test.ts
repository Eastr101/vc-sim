import { describe, it, expect } from 'vitest';
import { fundMultiples, irr } from '../finance/fundMetrics';

describe('fund multiples', () => {
  it('worked example: $80M paid in, $40M distributed, $120M NAV', () => {
    const r = fundMultiples({ paidIn: 80_000_000, distributions: 40_000_000, nav: 120_000_000 });
    expect(r.tvpi).toBe(2);
    expect(r.dpi).toBe(0.5);
    expect(r.rvpi).toBe(1.5);
    expect(r.steps.map((s) => s.label)).toContain('TVPI');
  });

  it('returns zeros before any capital is called', () => {
    const r = fundMultiples({ paidIn: 0, distributions: 0, nav: 0 });
    expect(r.tvpi).toBe(0);
    expect(r.dpi).toBe(0);
  });
});

describe('IRR (monthly cash flows, annualised)', () => {
  it('worked example: -100 now, +121 after 24 months = 10%', () => {
    const r = irr([
      { month: 0, amount: -100 },
      { month: 24, amount: 121 },
    ]);
    expect(r.annual).toBeCloseTo(0.1, 8);
  });

  it('textbook bond: -1000, then 100, 100, 1100 at years 1-3 = 10%', () => {
    const r = irr([
      { month: 0, amount: -1000 },
      { month: 12, amount: 100 },
      { month: 24, amount: 100 },
      { month: 36, amount: 1100 },
    ]);
    expect(r.annual).toBeCloseTo(0.1, 8);
  });

  it('handles losses: -100 now, +50 after 12 months = -50%', () => {
    const r = irr([
      { month: 0, amount: -100 },
      { month: 12, amount: 50 },
    ]);
    expect(r.annual).toBeCloseTo(-0.5, 8);
  });

  it('combines several flows in the same month', () => {
    const r = irr([
      { month: 0, amount: -60 },
      { month: 0, amount: -40 },
      { month: 24, amount: 121 },
    ]);
    expect(r.annual).toBeCloseTo(0.1, 8);
  });

  it('rejects cash flows with no sign change', () => {
    expect(() => irr([{ month: 0, amount: -100 }])).toThrow();
  });
});
