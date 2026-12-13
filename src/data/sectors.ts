// Sector content. Add or tweak sectors here without touching engine code.
// Ranges are [min, max]. Money in whole dollars, rates as decimals.

export interface Sector {
  id: string;
  name: string;
  marketSize: [number, number];       // total addressable market, $
  marketGrowth: [number, number];     // annual market growth rate
  competition: [number, number];      // 0 = open field, 1 = crowded
  monthlyBurnPerMrr: [number, number]; // burn as a multiple of MRR (capital intensity)
}

export const SECTORS: Sector[] = [
  { id: 'b2b-saas', name: 'B2B SaaS', marketSize: [2e9, 40e9], marketGrowth: [0.08, 0.2], competition: [0.5, 0.9], monthlyBurnPerMrr: [1.5, 4] },
  { id: 'fintech', name: 'Fintech', marketSize: [5e9, 80e9], marketGrowth: [0.1, 0.25], competition: [0.5, 0.9], monthlyBurnPerMrr: [2, 5] },
  { id: 'health', name: 'Digital health', marketSize: [3e9, 60e9], marketGrowth: [0.08, 0.18], competition: [0.3, 0.7], monthlyBurnPerMrr: [2, 6] },
  { id: 'climate', name: 'Climate tech', marketSize: [5e9, 100e9], marketGrowth: [0.15, 0.35], competition: [0.2, 0.6], monthlyBurnPerMrr: [3, 8] },
  { id: 'consumer', name: 'Consumer apps', marketSize: [1e9, 50e9], marketGrowth: [0.05, 0.15], competition: [0.6, 1], monthlyBurnPerMrr: [1.5, 5] },
  { id: 'ai-infra', name: 'AI infrastructure', marketSize: [5e9, 120e9], marketGrowth: [0.25, 0.6], competition: [0.6, 1], monthlyBurnPerMrr: [3, 8] },
  { id: 'marketplace', name: 'Marketplaces', marketSize: [2e9, 50e9], marketGrowth: [0.08, 0.2], competition: [0.4, 0.8], monthlyBurnPerMrr: [1.5, 4] },
  { id: 'deep-tech', name: 'Deep tech', marketSize: [3e9, 150e9], marketGrowth: [0.1, 0.3], competition: [0.1, 0.5], monthlyBurnPerMrr: [5, 12] },
];
