import type { Step } from './capTable';

export interface VcMethodInput {
  investment: number;
  /** Multiple of money the fund needs back, e.g. 10 for 10x. */
  targetMultiple: number;
  exitValue: number;
  /** Share of today's stake kept after future rounds, as a decimal (0.5 = keep half). */
  retention: number;
}

export interface VcMethodResult {
  ownershipAtExit: number;
  ownershipToday: number;
  postMoney: number;
  preMoney: number;
  steps: Step[];
}

/** VC method: work back from a target exit to the highest valuation that still hits the return. */
export function vcMethod(input: VcMethodInput): VcMethodResult {
  const { investment, targetMultiple, exitValue, retention } = input;

  const ownershipAtExit = (targetMultiple * investment) / exitValue;
  const ownershipToday = ownershipAtExit / retention;
  if (ownershipToday >= 1) {
    throw new Error('Target return needs 100% or more of the company: the deal cannot work');
  }
  const postMoney = Math.round(investment / ownershipToday);
  const preMoney = postMoney - investment;

  return {
    ownershipAtExit,
    ownershipToday,
    postMoney,
    preMoney,
    steps: [
      { label: 'Ownership needed at exit', formula: 'Target multiple x Investment / Exit value', value: ownershipAtExit },
      { label: 'Ownership needed today', formula: 'Ownership at exit / Retention', value: ownershipToday },
      { label: 'Post-money valuation', formula: 'Investment / Ownership needed today', value: postMoney },
      { label: 'Pre-money valuation', formula: 'Post-money - Investment', value: preMoney },
    ],
  };
}
