import { totalShares, type CapTable, type Holder, type Step } from './capTable';

export interface PricedRoundInput {
  capTable: CapTable;
  preMoney: number;
  investment: number;
  investorName: string;
  /** Unallocated option pool required after the round, as a decimal of post-money shares. */
  targetPoolPct: number;
}

export interface PricedRoundResult {
  capTable: CapTable;
  postMoney: number;
  pricePerShare: number;
  investorShares: number;
  newPoolShares: number;
  /** Value the deal really puts on the shares that existed before the round (excludes the new pool). */
  effectivePreMoney: number;
  steps: Step[];
}

const POOL_NAME = 'Option pool';

/**
 * A priced equity round with the option pool shuffle: the pool top-up is created
 * before the investment, so it sits in the pre-money share count and dilutes only
 * existing holders. Price is rounded to $0.0001 and investor shares rounded down,
 * as in real share purchase agreements.
 */
export function pricedRound(input: PricedRoundInput): PricedRoundResult {
  const { capTable, preMoney, investment, investorName, targetPoolPct } = input;

  const postMoney = preMoney + investment;
  const investorPct = investment / postMoney;
  const existingPool = capTable.holders
    .filter((h) => h.kind === 'pool')
    .reduce((sum, h) => sum + h.shares, 0);
  const nonPoolShares = totalShares(capTable) - existingPool;

  const othersPct = 1 - investorPct - targetPoolPct;
  if (othersPct <= 0) {
    throw new Error('Investor stake plus option pool must be under 100% of post-money');
  }

  // Work back from the post-money: existing non-pool holders end up with (1 - investor% - pool%).
  const impliedPostShares = nonPoolShares / othersPct;
  const newPoolShares = Math.max(0, Math.round(targetPoolPct * impliedPostShares - existingPool));

  const preMoneyShares = nonPoolShares + existingPool + newPoolShares;
  const pricePerShare = Math.round((preMoney / preMoneyShares) * 10_000) / 10_000;
  // Small epsilon so float noise (e.g. 1999999.9999) doesn't lose a share.
  const investorShares = Math.floor(investment / pricePerShare + 1e-9);
  const effectivePreMoney = (nonPoolShares + existingPool) * pricePerShare;

  const holders: Holder[] = capTable.holders.map((h) => ({ ...h }));
  if (newPoolShares > 0) {
    const pool = holders.find((h) => h.kind === 'pool');
    if (pool) pool.shares += newPoolShares;
    else holders.push({ name: POOL_NAME, kind: 'pool', shares: newPoolShares });
  }
  holders.push({ name: investorName, kind: 'preferred', shares: investorShares });

  const steps: Step[] = [
    { label: 'Post-money valuation', formula: 'Pre-money + Investment', value: postMoney },
    { label: 'Investor ownership', formula: 'Investment / Post-money', value: investorPct },
    {
      label: 'Implied post-money shares',
      formula: 'Existing non-pool shares / (1 - investor % - target pool %)',
      value: impliedPostShares,
    },
    {
      label: 'New option pool shares',
      formula: 'Target pool % x post-money shares - existing pool (not below 0)',
      value: newPoolShares,
    },
    {
      label: 'Fully diluted pre-money shares',
      formula: 'Existing shares + new pool shares',
      value: preMoneyShares,
    },
    {
      label: 'Price per share',
      formula: 'Pre-money / Fully diluted pre-money shares (to $0.0001)',
      value: pricePerShare,
    },
    { label: 'Investor shares', formula: 'Investment / Price per share (rounded down)', value: investorShares },
    {
      label: 'Effective pre-money',
      formula: 'Shares before the round x Price per share',
      value: effectivePreMoney,
    },
  ];

  return {
    capTable: { holders },
    postMoney,
    pricePerShare,
    investorShares,
    newPoolShares,
    effectivePreMoney,
    steps,
  };
}
