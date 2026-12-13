// Cap table: who owns how many shares. Shares are integers; pct is a decimal (0.2 = 20%).

export type HolderKind = 'common' | 'preferred' | 'pool';

export interface Holder {
  name: string;
  kind: HolderKind;
  shares: number;
}

export interface CapTable {
  holders: Holder[];
}

/** One line of "show the maths": a label, the formula in words, and the result. */
export interface Step {
  label: string;
  formula: string;
  value: number;
}

export function totalShares(table: CapTable): number {
  return table.holders.reduce((sum, h) => sum + h.shares, 0);
}

export function ownership(table: CapTable): (Holder & { pct: number })[] {
  const total = totalShares(table);
  return table.holders.map((h) => ({ ...h, pct: total === 0 ? 0 : h.shares / total }));
}
