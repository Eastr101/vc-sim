import type { CapTable, HolderKind, Step } from './capTable';

export interface Preference {
  /** Name of a preferred holder in the cap table. */
  holder: string;
  /** Liquidation preference in dollars (investment x multiple; 1x = amount invested). */
  preference: number;
}

export interface WaterfallInput {
  capTable: CapTable;
  preferences: Preference[];
  /** Proceeds to shareholders, whole dollars. */
  exitValue: number;
}

export type PayoutChoice = 'preference' | 'converted' | 'common' | 'unallocated';

export interface Payout {
  name: string;
  kind: HolderKind;
  shares: number;
  choice: PayoutChoice;
  amount: number;
}

export interface WaterfallResult {
  payouts: Payout[];
  /** Dollars per share paid to common (and converted preferred). */
  pricePerCommonShare: number;
  steps: Step[];
}

/** Split a whole-dollar total by weights so the parts are whole dollars that add up exactly. */
function allocate(total: number, weights: number[]): number[] {
  const sum = weights.reduce((s, w) => s + w, 0);
  if (sum === 0) return weights.map(() => 0);
  const raw = weights.map((w) => (total * w) / sum);
  const parts = raw.map(Math.floor);
  let left = total - parts.reduce((s, p) => s + p, 0);
  const order = raw.map((r, i) => ({ i, frac: r - Math.floor(r) })).sort((a, b) => b.frac - a.frac);
  for (let k = 0; left > 0 && k < order.length; k++, left--) parts[order[k].i] += 1;
  return parts;
}

/**
 * Exit waterfall with 1x (or any multiple) non-participating preferred, all series pari passu.
 * Each preferred holder takes its preference or converts to common, whichever pays more.
 * Unallocated option pool shares are never issued, so they receive nothing.
 */
export function exitWaterfall(input: WaterfallInput): WaterfallResult {
  const { capTable, preferences, exitValue } = input;
  const prefOf = new Map(preferences.map((p) => [p.holder, p.preference]));
  const holders = capTable.holders;

  for (const h of holders) {
    if (h.kind === 'preferred' && !prefOf.has(h.name)) {
      throw new Error(`No liquidation preference given for ${h.name}`);
    }
  }

  const commonShares = holders.filter((h) => h.kind === 'common').reduce((s, h) => s + h.shares, 0);
  const converted = new Set<string>();
  const steps: Step[] = [];

  // Convert holders one at a time, cheapest preference per share first, while converting pays more.
  for (;;) {
    const stay = holders.filter((h) => h.kind === 'preferred' && !converted.has(h.name));
    const totalPref = stay.reduce((s, h) => s + prefOf.get(h.name)!, 0);
    if (exitValue <= totalPref) break;
    const sharingShares =
      commonShares + holders.filter((h) => converted.has(h.name)).reduce((s, h) => s + h.shares, 0);
    const pps = (exitValue - totalPref) / sharingShares;
    const better = stay
      .filter((h) => h.shares * pps > prefOf.get(h.name)!)
      .sort((a, b) => prefOf.get(a.name)! / a.shares - prefOf.get(b.name)! / b.shares);
    if (better.length === 0) break;
    converted.add(better[0].name);
    steps.push({
      label: `${better[0].name} converts`,
      formula: 'As-converted value (shares x common price) beats preference',
      value: better[0].shares * pps,
    });
  }

  const stay = holders.filter((h) => h.kind === 'preferred' && !converted.has(h.name));
  const totalPref = stay.reduce((s, h) => s + prefOf.get(h.name)!, 0);
  const amounts = new Map<string, number>();

  let pricePerCommonShare = 0;
  if (exitValue <= totalPref) {
    // Not enough to cover preferences: pari passu split, common gets nothing.
    const parts = allocate(exitValue, stay.map((h) => prefOf.get(h.name)!));
    stay.forEach((h, i) => amounts.set(h.name, parts[i]));
  } else {
    stay.forEach((h) => amounts.set(h.name, prefOf.get(h.name)!));
    const sharing = holders.filter((h) => h.kind === 'common' || converted.has(h.name));
    const remaining = exitValue - totalPref;
    const parts = allocate(remaining, sharing.map((h) => h.shares));
    sharing.forEach((h, i) => amounts.set(h.name, parts[i]));
    const sharingShares = sharing.reduce((s, h) => s + h.shares, 0);
    pricePerCommonShare = sharingShares === 0 ? 0 : remaining / sharingShares;
  }

  steps.unshift(
    { label: 'Exit value', formula: 'Proceeds to shareholders', value: exitValue },
    { label: 'Preferences paid', formula: 'Sum of preferences of holders not converting (capped at exit value)', value: Math.min(totalPref, exitValue) },
  );
  steps.push({
    label: 'Price per common share',
    formula: '(Exit value - Preferences paid) / (Common + converted shares)',
    value: pricePerCommonShare,
  });

  const payouts: Payout[] = holders.map((h) => ({
    name: h.name,
    kind: h.kind,
    shares: h.shares,
    choice:
      h.kind === 'pool' ? 'unallocated' : h.kind === 'common' ? 'common' : converted.has(h.name) ? 'converted' : 'preference',
    amount: amounts.get(h.name) ?? 0,
  }));

  return { payouts, pricePerCommonShare, steps };
}
