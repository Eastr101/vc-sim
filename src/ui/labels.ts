import { SECTORS } from '../data/sectors';
import { STAGES } from '../data/stages';
import type { DealStatus } from '../engine/game';

export const sectorName = (id: string) => SECTORS.find((s) => s.id === id)?.name ?? id;
export const stageName = (id: string) => STAGES.find((s) => s.id === id)?.name ?? id;

export const STATUS_LABEL: Record<DealStatus, string> = { new: 'New', passed: 'Passed', meeting: 'Meeting' };
