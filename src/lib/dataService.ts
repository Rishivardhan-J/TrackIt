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


import { MOCK_SUBMISSIONS } from '../data/opportunities';
import type { Submission } from '../types';

export const getSubmissions = async (): Promise<Submission[]> => {
  await delay(400);
  return MOCK_SUBMISSIONS.filter(s => s.moderationStatus === 'pending' || s.moderationStatus === 'flagged');
};

export const approveSubmission = async (id: string, edits?: Partial<Opportunity>): Promise<void> => {
  await delay(400);
  const subIndex = MOCK_SUBMISSIONS.findIndex(s => s.id === id);
  if (subIndex > -1) {
    const sub = MOCK_SUBMISSIONS[subIndex];
    sub.moderationStatus = 'approved';
    const newOpp: Opportunity = {
      ...sub,
      id: `opp-${Date.now()}`,
      status: 'live',
      postedAt: new Date().toISOString(),
      trackCount: 0,
      viewCount: 0,
      verified: true,
      ...edits
    } as Opportunity;
    MOCK_OPPORTUNITIES.unshift(newOpp);
    MOCK_ACTIVITY_LOG.unshift({
      id: `act-${Date.now()}`,
      actor: 'Admin',
      action: 'approved',
      targetTitle: newOpp.title,
      timestamp: new Date().toISOString()
    });
  }
};

export const rejectSubmission = async (id: string, note: string): Promise<void> => {
  await delay(400);
  const sub = MOCK_SUBMISSIONS.find(s => s.id === id);
  if (sub) {
    sub.moderationStatus = 'rejected';
    sub.internalNote = note;
    MOCK_ACTIVITY_LOG.unshift({
      id: `act-${Date.now()}`,
      actor: 'Admin',
      action: 'rejected',
      targetTitle: sub.title,
      timestamp: new Date().toISOString()
    });
  }
};

export const flagSubmission = async (id: string): Promise<void> => {
  await delay(400);
  const sub = MOCK_SUBMISSIONS.find(s => s.id === id);
  if (sub) {
    sub.moderationStatus = sub.moderationStatus === 'flagged' ? 'pending' : 'flagged';
  }
};

export const getListingAnalytics = async (id: string) => {
  await delay(300);
  const opp = MOCK_OPPORTUNITIES.find(o => o.id === id);
  if (!opp) throw new Error('Not found');
  
  // Synthesize time-series data
  const days = 14;
  const history = Array.from({ length: days }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    
    // Create a curve: higher at ends or random noise
    const baseViews = Math.max(0, opp.viewCount / days);
    const noise = (Math.random() - 0.5) * baseViews;
    
    return {
      date: d.toISOString().slice(0, 10),
      views: Math.max(0, Math.floor(baseViews + noise))
    };
  });
  
  return {
    views: opp.viewCount,
    tracks: opp.trackCount,
    ctr: Math.floor((opp.trackCount / opp.viewCount) * 100) || 0,
    history
  };
};

export const bulkImportOpportunities = async (opportunities: Omit<Opportunity, 'id' | 'postedAt' | 'trackCount' | 'viewCount' | 'verified'>[]) => {
  await delay(500);
  const newOpps = opportunities.map(o => ({
    ...o,
    id: `opp-${Math.random().toString(36).substr(2, 9)}`,
    postedAt: new Date().toISOString(),
    trackCount: 0,
    viewCount: 0,
    verified: false,
    status: 'draft' as const
  }));
  MOCK_OPPORTUNITIES.unshift(...newOpps);
  
  MOCK_ACTIVITY_LOG.unshift({
    id: `act-${Date.now()}`,
    actor: 'Admin',
    action: 'created',
    targetTitle: `${opportunities.length} Listings (Import)`,
    timestamp: new Date().toISOString()
  });
};

import type { UserProfile, StudentNotificationPrefs, AdminNotificationPrefs } from '../types';

export const updateUserProfile = async (uid: string, data: Partial<UserProfile>): Promise<void> => {
  await delay(300);
  // In a real app, update DB. Here, we can also update local storage if it's the current user.
  const saved = localStorage.getItem('trackit_user');
  if (saved) {
    const user = JSON.parse(saved);
    if (user.id === uid) {
      localStorage.setItem('trackit_user', JSON.stringify({ ...user, ...data }));
    }
  }
};

export const updateNotificationPrefs = async (uid: string, prefs: Partial<StudentNotificationPrefs | AdminNotificationPrefs>): Promise<void> => {
  await delay(300);
  localStorage.setItem(`trackit_prefs_${uid}`, JSON.stringify(prefs));
};

export const getNotificationPrefs = async (uid: string): Promise<any> => {
  await delay(200);
  const saved = localStorage.getItem(`trackit_prefs_${uid}`);
  return saved ? JSON.parse(saved) : null;
};
