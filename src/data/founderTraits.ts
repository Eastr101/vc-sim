// Founder traits. Each is scored 0 to 1. `noise` is how hard the trait is
// to read from a pitch meeting alone (the standard deviation of the error).

export interface FounderTraitDef {
  id: FounderTraitId;
  name: string;
  description: string;
  noise: number;
}

export type FounderTraitId = 'technicalDepth' | 'selling' | 'grit' | 'coachability' | 'integrity';

export const FOUNDER_TRAITS: FounderTraitDef[] = [
  { id: 'technicalDepth', name: 'Technical depth', description: 'Can the team actually build the product?', noise: 0.15 },
  { id: 'selling', name: 'Selling ability', description: 'Can they win customers, hires and investors?', noise: 0.1 },
  { id: 'grit', name: 'Grit', description: 'Will they keep going when things get hard?', noise: 0.25 },
  { id: 'coachability', name: 'Coachability', description: 'Do they listen and adapt to advice?', noise: 0.2 },
  { id: 'integrity', name: 'Integrity', description: 'Are they honest with investors, staff and customers?', noise: 0.3 },
];
