// Diligence maths. A new reading is blended with what you already knew by
// inverse-variance weighting: each reading counts in proportion to 1 / sigma².

import type { Rng } from '../rng';
import type { Metric, Startup } from './startupGenerator';
import { applyNoise } from './startupGenerator';
import type { DiligenceAction, MetricPath } from '../../data/diligence';

export interface Reading { value: number; sigma: number }

export function combineReadings(prior: Reading, reading: Reading) {
  const priorWeight = 1 / prior.sigma ** 2;
  const readingWeight = 1 / reading.sigma ** 2;
  const totalWeight = priorWeight + readingWeight;
  return {
    value: (priorWeight * prior.value + readingWeight * reading.value) / totalWeight,
    sigma: 1 / Math.sqrt(totalWeight),
    steps: { prior, reading, priorWeight, readingWeight, totalWeight },
  };
}

/** What the player knows: estimate ± 2 sigma (about 95% confidence). */
export function metricRange(m: Metric): { low: number; high: number } {
  if (m.kind === 'score') {
    return { low: Math.max(0, m.observed - 2 * m.sigma), high: Math.min(1, m.observed + 2 * m.sigma) };
  }
  return { low: Math.max(0, m.observed * (1 - 2 * m.sigma)), high: m.observed * (1 + 2 * m.sigma) };
}

export function getMetric(s: Startup, path: MetricPath): Metric {
  const [group, key] = path.split('.') as ['founders' | 'market' | 'traction', string];
  return (s[group] as Record<string, Metric>)[key];
}

/** Returns a new startup with every metric the action covers narrowed. */
export function applyDiligence(s: Startup, action: DiligenceAction, rng: Rng): Startup {
  const next: Startup = { ...s, founders: { ...s.founders }, market: { ...s.market }, traction: { ...s.traction } };
  for (const path of action.metrics) {
    const m = getMetric(s, path);
    const value = applyNoise(m.trueValue, action.sigma, rng.normal(), m.kind);
    const c = combineReadings({ value: m.observed, sigma: m.sigma }, { value, sigma: action.sigma });
    const [group, key] = path.split('.') as ['founders' | 'market' | 'traction', string];
    (next[group] as Record<string, Metric>)[key] = { ...m, observed: c.value, sigma: c.sigma };
  }
  return next;
}
