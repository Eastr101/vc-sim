// Funding stages the fund invests in. Ranges are [min, max].

export interface Stage {
  id: StageId;
  name: string;
  mrr: [number, number];       // monthly recurring revenue, $
  roundSize: [number, number]; // amount being raised, $
}

export type StageId = 'pre-seed' | 'seed' | 'series-a';

export const STAGES: Stage[] = [
  { id: 'pre-seed', name: 'Pre-seed', mrr: [0, 10_000], roundSize: [500_000, 2_000_000] },
  { id: 'seed', name: 'Seed', mrr: [10_000, 80_000], roundSize: [2_000_000, 5_000_000] },
  { id: 'series-a', name: 'Series A', mrr: [80_000, 300_000], roundSize: [8_000_000, 20_000_000] },
];

export const LOCATIONS = ['London', 'Berlin', 'Paris', 'Stockholm', 'Amsterdam', 'New York', 'San Francisco', 'Austin'];
