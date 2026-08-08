import { MOCK_OPPORTUNITIES, MOCK_TRACKED } from '../data/opportunities';
import type { Opportunity, TrackedOpportunity } from '../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function getOpportunities(): Promise<Opportunity[]> {
  await delay(200);
  return [...MOCK_OPPORTUNITIES];
}

export async function getOpportunityById(id: string): Promise<Opportunity | null> {
  await delay(150);
  const found = MOCK_OPPORTUNITIES.find(o => o.id === id);
  return found || null;
}

export async function getTrackedByUser(uid: string): Promise<(TrackedOpportunity & { opportunity: Opportunity })[]> {
  await delay(200);
  const userTracked = MOCK_TRACKED.filter(t => t.userId === uid);
  
  // Hydrate with opportunity data
  return userTracked.map(t => {
    const opp = MOCK_OPPORTUNITIES.find(o => o.id === t.opportunityId)!;
    return { ...t, opportunity: opp };
  });
}
