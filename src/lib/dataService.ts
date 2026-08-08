import { MOCK_OPPORTUNITIES, MOCK_TRACKED } from '../data/opportunities';
import type { Opportunity, TrackedOpportunity, PipelineStatus } from '../types';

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

export async function trackOpportunity(userId: string, opportunityId: string, status: PipelineStatus = 'interested'): Promise<TrackedOpportunity> {
  await delay(150);
  const newTracked: TrackedOpportunity = {
    id: `trk-${Date.now()}`,
    opportunityId,
    userId,
    status,
    notes: "",
    addedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  MOCK_TRACKED.push(newTracked);
  return newTracked;
}

export async function updateTrackedStatus(trackId: string, status: PipelineStatus): Promise<TrackedOpportunity | null> {
  await delay(150);
  const idx = MOCK_TRACKED.findIndex(t => t.id === trackId);
  if (idx === -1) return null;
  MOCK_TRACKED[idx] = { ...MOCK_TRACKED[idx], status, updatedAt: new Date().toISOString() };
  return MOCK_TRACKED[idx];
}

export async function updateTrackedNotes(trackId: string, notes: string): Promise<TrackedOpportunity | null> {
  await delay(150);
  const idx = MOCK_TRACKED.findIndex(t => t.id === trackId);
  if (idx === -1) return null;
  MOCK_TRACKED[idx] = { ...MOCK_TRACKED[idx], notes, updatedAt: new Date().toISOString() };
  return MOCK_TRACKED[idx];
}

export async function removeTracked(trackId: string): Promise<boolean> {
  await delay(150);
  const idx = MOCK_TRACKED.findIndex(t => t.id === trackId);
  if (idx === -1) return false;
  MOCK_TRACKED.splice(idx, 1);
  return true;
}

export async function getComments(_opportunityId: string) {
  await delay(150);
  // Mock some comments
  return [
    { id: 'c1', author: 'Alumni Dev', role: 'SWE 2024', text: 'They ask a lot about core data structures in round 1. Be prepared!', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
    { id: 'c2', author: 'Rahul', role: 'Student', text: 'Does anyone know if we need to send the transcripts physically?', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() }
  ];
}

import { MOCK_ACTIVITY_LOG } from '../data/opportunities';
import type { ActivityLog } from '../types';

export async function createOpportunity(opp: Omit<Opportunity, 'id' | 'postedAt' | 'trackCount' | 'viewCount' | 'verified'>): Promise<Opportunity> {
  await delay(200);
  const newOpp: Opportunity = {
    ...opp,
    id: `opp-${Date.now()}`,
    postedAt: new Date().toISOString(),
    trackCount: 0,
    viewCount: 0,
    verified: false,
  };
  MOCK_OPPORTUNITIES.unshift(newOpp);
  
  MOCK_ACTIVITY_LOG.unshift({
    id: `act-${Date.now()}`,
    actor: 'Admin',
    action: 'created',
    targetTitle: newOpp.title,
    timestamp: new Date().toISOString()
  });

  return newOpp;
}

export async function updateOpportunity(id: string, updates: Partial<Opportunity>): Promise<Opportunity | null> {
  await delay(200);
  const idx = MOCK_OPPORTUNITIES.findIndex(o => o.id === id);
  if (idx === -1) return null;
  
  MOCK_OPPORTUNITIES[idx] = { ...MOCK_OPPORTUNITIES[idx], ...updates };
  
  MOCK_ACTIVITY_LOG.unshift({
    id: `act-${Date.now()}`,
    actor: 'Admin',
    action: 'updated',
    targetTitle: MOCK_OPPORTUNITIES[idx].title,
    timestamp: new Date().toISOString()
  });

  return MOCK_OPPORTUNITIES[idx];
}

export async function deleteOpportunity(id: string): Promise<boolean> {
  await delay(200);
  const idx = MOCK_OPPORTUNITIES.findIndex(o => o.id === id);
  if (idx === -1) return false;
  
  const title = MOCK_OPPORTUNITIES[idx].title;
  MOCK_OPPORTUNITIES.splice(idx, 1);
  
  MOCK_ACTIVITY_LOG.unshift({
    id: `act-${Date.now()}`,
    actor: 'Admin',
    action: 'deleted',
    targetTitle: title,
    timestamp: new Date().toISOString()
  });

  return true;
}

export async function duplicateOpportunity(id: string): Promise<Opportunity | null> {
  await delay(200);
  const existing = MOCK_OPPORTUNITIES.find(o => o.id === id);
  if (!existing) return null;
  
  const cloned: Opportunity = {
    ...existing,
    id: `opp-${Date.now()}`,
    title: `${existing.title} (Copy)`,
    status: 'draft',
    trackCount: 0,
    viewCount: 0,
    postedAt: new Date().toISOString(),
  };
  
  MOCK_OPPORTUNITIES.unshift(cloned);
  return cloned;
}

export async function checkAndExpireListings(): Promise<void> {
  await delay(100);
  const now = Date.now();
  MOCK_OPPORTUNITIES.forEach(opp => {
    if (opp.status === 'live' && new Date(opp.deadline).getTime() < now) {
      opp.status = 'closed';
    }
  });
}

export async function getActivityLog(): Promise<ActivityLog[]> {
  await delay(150);
  return [...MOCK_ACTIVITY_LOG];
}
