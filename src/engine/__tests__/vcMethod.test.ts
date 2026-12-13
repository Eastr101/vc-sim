import { describe, it, expect } from 'vitest';
import { vcMethod } from '../finance/vcMethod';

describe('VC method', () => {
  it('worked example: $2M, 10x target, $100M exit, 50% retention', () => {
    const r = vcMethod({ investment: 2_000_000, targetMultiple: 10, exitValue: 100_000_000, retention: 0.5 });
    expect(r.ownershipAtExit).toBeCloseTo(0.2, 10);
    expect(r.ownershipToday).toBeCloseTo(0.4, 10);
    expect(r.postMoney).toBe(5_000_000);
    expect(r.preMoney).toBe(3_000_000);
    expect(r.steps.map((s) => s.label)).toContain('Ownership needed today');
  });

  it('with no future dilution (retention 1), ownership today equals ownership at exit', () => {
    const r = vcMethod({ investment: 5_000_000, targetMultiple: 5, exitValue: 250_000_000, retention: 1 });
    expect(r.ownershipToday).toBeCloseTo(0.1, 10);
    expect(r.postMoney).toBe(50_000_000);
    expect(r.preMoney).toBe(45_000_000);
  });

  it('rejects a deal that would need 100% or more of the company', () => {
    expect(() =>
      vcMethod({ investment: 10_000_000, targetMultiple: 10, exitValue: 100_000_000, retention: 0.5 }),
    ).toThrow();
  });
});
