// Diligence actions. Each costs time blocks and gives a fresh, more accurate
// reading (noise `sigma`) of every metric it covers.

import type { FounderTraitId } from './founderTraits';

export type MetricPath =
  | `founders.${FounderTraitId}`
  | 'market.size' | 'market.annualGrowth' | 'market.competition' | 'market.timing'
  | 'traction.mrr' | 'traction.monthlyGrowth' | 'traction.retention' | 'traction.monthlyBurn' | 'traction.runwayMonths';

export type DiligenceId = 'founderReferences' | 'customerCalls' | 'marketSizing' | 'unitEconomics' | 'technicalReview';

export interface DiligenceAction {
  id: DiligenceId;
  name: string;
  description: string;
  blocks: number;
  sigma: number;
  metrics: MetricPath[];
}

export const DILIGENCE_ACTIONS: DiligenceAction[] = [
  {
    id: 'founderReferences', name: 'Founder reference calls', blocks: 2, sigma: 0.1,
    description: 'Talk to people who have worked with the founders.',
    metrics: ['founders.integrity', 'founders.grit', 'founders.coachability'],
  },
  {
    id: 'customerCalls', name: 'Customer calls', blocks: 2, sigma: 0.08,
    description: 'Ask customers whether they really use and pay for the product.',
    metrics: ['traction.retention', 'traction.monthlyGrowth'],
  },
  {
    id: 'marketSizing', name: 'Market sizing', blocks: 2, sigma: 0.15,
    description: 'Build top-down and bottom-up estimates of the market.',
    metrics: ['market.size', 'market.annualGrowth', 'market.competition', 'market.timing'],
  },
  {
    id: 'unitEconomics', name: 'Unit economics review', blocks: 1, sigma: 0.05,
    description: 'Check revenue, burn and runway against bank statements.',
    metrics: ['traction.mrr', 'traction.monthlyBurn', 'traction.runwayMonths'],
  },
  {
    id: 'technicalReview', name: 'Technical review', blocks: 2, sigma: 0.08,
    description: 'Have an engineer look under the hood.',
    metrics: ['founders.technicalDepth'],
  },
];
