// Startup generator. Every startup has a hidden true quality that drives its
// true metrics; the player only ever sees `observed` = true value + noise.

import type { Rng } from '../rng';
import { SECTORS } from '../../data/sectors';
import { STAGES, LOCATIONS } from '../../data/stages';
import type { StageId } from '../../data/stages';
import { FOUNDER_TRAITS } from '../../data/founderTraits';
import type { FounderTraitId } from '../../data/founderTraits';
import { NAME_PREFIXES, NAME_SUFFIXES } from '../../data/names';

/**
 * 'relative': money and rates. observed = true × (1 + sigma × z), floored at 0.
 * 'score':    0-1 scores.      observed = true + sigma × z, clamped to 0-1.
 */
export type NoiseKind = 'relative' | 'score';

export interface Metric {
  trueValue: number; // hidden from the player
  observed: number;  // what the player sees
  sigma: number;     // noise level; diligence will shrink this later
  kind: NoiseKind;
}

export interface Startup {
  id: string;
  name: string;
  sectorId: string;
  stageId: StageId;
  location: string;
  roundSize: number;
  trueQuality: number; // 0-1, never shown to the player
  founders: Record<FounderTraitId, Metric>;
  market: { size: Metric; annualGrowth: Metric; competition: Metric; timing: Metric };
  traction: { mrr: Metric; monthlyGrowth: Metric; retention: Metric; monthlyBurn: Metric; runwayMonths: Metric };
}

/** How noisy each metric looks from a pitch deck alone (before diligence). */
export const PITCH_NOISE = {
  mrr: 0.2,
  monthlyGrowth: 0.3,
  retention: 0.15,
  monthlyBurn: 0.15,
  runwayMonths: 0.2,
  marketSize: 0.5,
  marketGrowth: 0.3,
  competition: 0.2,
  timing: 0.2,
};

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const lerp = ([lo, hi]: [number, number], t: number) => lo + (hi - lo) * t;

/** The noise rule. z is a standard normal draw. Pure, so it can be shown as "the maths". */
export function applyNoise(trueValue: number, sigma: number, z: number, kind: NoiseKind): number {
  if (kind === 'score') return clamp(trueValue + sigma * z, 0, 1);
  return Math.max(0, trueValue * (1 + sigma * z));
}

function observe(rng: Rng, trueValue: number, sigma: number, kind: NoiseKind, wholeDollars = false): Metric {
  const raw = applyNoise(trueValue, sigma, rng.normal(), kind);
  return { trueValue, observed: wholeDollars ? Math.round(raw) : raw, sigma, kind };
}

/** A 0-1 score pulled towards quality, with some independent randomness. */
function qualityScore(rng: Rng, quality: number, base: number, weight: number, spread: number): number {
  return clamp(base + weight * quality + spread * rng.normal(), 0, 1);
}

/**
 * qualityExponent tilts quality: q = random^exponent, mean 1 / (1 + exponent).
 * Default 1.5 gives mean 0.4: most startups are mediocre, a few are great.
 */
export function generateStartup(rng: Rng, id: string, qualityExponent = 1.5): Startup {
  const q = rng.next() ** qualityExponent;

  const sector = rng.pick(SECTORS);
  const stage = rng.pick(STAGES);
  const name = rng.pick(NAME_PREFIXES) + rng.pick(NAME_SUFFIXES);
  const location = rng.pick(LOCATIONS);
  const roundSize = Math.round(rng.range(...stage.roundSize) / 10_000) * 10_000;

  const founders = {} as Record<FounderTraitId, Metric>;
  for (const t of FOUNDER_TRAITS) {
    founders[t.id] = observe(rng, qualityScore(rng, q, 0.3, 0.5, 0.15), t.noise, 'score');
  }

  const mrr = Math.round(lerp(stage.mrr, clamp(0.5 * q + 0.5 * rng.next(), 0, 1)));
  const monthlyGrowth = clamp(0.01 + 0.14 * q + 0.03 * rng.normal(), -0.05, 0.4);
  const retention = qualityScore(rng, q, 0.5, 0.4, 0.1);
  // Pre-revenue teams still burn cash, so use a $15k floor.
  const monthlyBurn = Math.round(Math.max(mrr, 15_000) * rng.range(...sector.monthlyBurnPerMrr));
  const runwayMonths = rng.range(4, 24);

  const marketSize = Math.round(rng.range(...sector.marketSize));
  const marketGrowth = rng.range(...sector.marketGrowth);
  const competition = rng.range(...sector.competition);
  const timing = qualityScore(rng, q, 0.3, 0.4, 0.2);

  return {
    id,
    name,
    sectorId: sector.id,
    stageId: stage.id,
    location,
    roundSize,
    trueQuality: q,
    founders,
    market: {
      size: observe(rng, marketSize, PITCH_NOISE.marketSize, 'relative', true),
      annualGrowth: observe(rng, marketGrowth, PITCH_NOISE.marketGrowth, 'relative'),
      competition: observe(rng, competition, PITCH_NOISE.competition, 'score'),
      timing: observe(rng, timing, PITCH_NOISE.timing, 'score'),
    },
    traction: {
      mrr: observe(rng, mrr, PITCH_NOISE.mrr, 'relative', true),
      monthlyGrowth: observe(rng, monthlyGrowth, PITCH_NOISE.monthlyGrowth, 'relative'),
      retention: observe(rng, retention, PITCH_NOISE.retention, 'score'),
      monthlyBurn: observe(rng, monthlyBurn, PITCH_NOISE.monthlyBurn, 'relative', true),
      runwayMonths: observe(rng, runwayMonths, PITCH_NOISE.runwayMonths, 'relative'),
    },
  };
}

export function generateStartups(rng: Rng, count: number): Startup[] {
  return Array.from({ length: count }, (_, i) => generateStartup(rng, `s${i + 1}`));
}
