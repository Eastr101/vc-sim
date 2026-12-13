import type { Step } from './capTable';

export interface FundMultiplesInput {
  /** Capital LPs have paid in so far. */
  paidIn: number;
  /** Cash returned to LPs so far. */
  distributions: number;
  /** Net asset value: current value of what the fund still holds. */
  nav: number;
}

export interface FundMultiplesResult {
  tvpi: number;
  dpi: number;
  rvpi: number;
  steps: Step[];
}

export function fundMultiples(input: FundMultiplesInput): FundMultiplesResult {
  const { paidIn, distributions, nav } = input;
  const ratio = (x: number) => (paidIn === 0 ? 0 : x / paidIn);
  const tvpi = ratio(distributions + nav);
  const dpi = ratio(distributions);
  const rvpi = ratio(nav);
  return {
    tvpi,
    dpi,
    rvpi,
    steps: [
      { label: 'TVPI', formula: '(Distributions + NAV) / Paid-in capital', value: tvpi },
      { label: 'DPI', formula: 'Distributions / Paid-in capital', value: dpi },
      { label: 'RVPI', formula: 'NAV / Paid-in capital', value: rvpi },
    ],
  };
}

export interface CashFlow {
  /** Months from the start (0 = first month). */
  month: number;
  /** Negative = money paid in, positive = money received. */
  amount: number;
}

export interface IrrResult {
  monthly: number;
  annual: number;
  steps: Step[];
}

/**
 * IRR: the discount rate at which the net present value of all cash flows is zero.
 * Solved monthly by bisection, then annualised with compounding: (1 + monthly)^12 - 1.
 */
export function irr(flows: CashFlow[]): IrrResult {
  const byMonth = new Map<number, number>();
  for (const f of flows) byMonth.set(f.month, (byMonth.get(f.month) ?? 0) + f.amount);
  const merged = [...byMonth.entries()];

  if (!merged.some(([, a]) => a < 0) || !merged.some(([, a]) => a > 0)) {
    throw new Error('IRR needs at least one outflow and one inflow');
  }

  const npv = (rate: number) => merged.reduce((s, [t, a]) => s + a / Math.pow(1 + rate, t), 0);

  let lo = -0.9; // -90% a month
  let hi = 10; // +1000% a month
  if (Math.sign(npv(lo)) === Math.sign(npv(hi))) {
    throw new Error('IRR could not be found in the search range');
  }
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (Math.sign(npv(mid)) === Math.sign(npv(lo))) lo = mid;
    else hi = mid;
  }
  const monthly = (lo + hi) / 2;
  const annual = Math.pow(1 + monthly, 12) - 1;

  return {
    monthly,
    annual,
    steps: [
      { label: 'Monthly IRR', formula: 'Rate where sum of cash flow / (1 + rate)^month = 0', value: monthly },
      { label: 'Annual IRR', formula: '(1 + monthly IRR)^12 - 1', value: annual },
    ],
  };
}
