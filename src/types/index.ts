export type OpportunityType = 'internship' | 'hackathon';
export type LocationType = 'remote' | 'onsite' | 'hybrid';
export type CompensationType = 'paid' | 'unpaid';

export interface Opportunity {
  id: string;
  title: string;
  orgName: string;
  type: OpportunityType;
  deadline: string; // ISO string
  tags: string[];
  location: {
    type: LocationType;
    city?: string; // Optional if remote
  };
  compensation: {
    type: CompensationType;
    amount?: string; // E.g., "₹35,000/month", "₹1,20,000 Prize Pool"
    details?: string;
  };
  trackCount: number;
  viewCount: number;
  verified: boolean;
  description: string;
  eligibility: string;
  status: 'draft' | 'live' | 'closed';
  publishAt?: string; // ISO string
  postedAt: string; // ISO string
  link: string;
  duration?: string;
  teamSize?: string;
}

export type PipelineStatus = 'interested' | 'applied' | 'interview' | 'accepted' | 'rejected';

export interface TrackedOpportunity {
  id: string;
  opportunityId: string;
  userId: string;
  status: PipelineStatus;
  notes: string;
  interviewDate?: string; // ISO string if applicable
  addedAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface ActivityLog {
  id: string;
  actor: string;
  action: 'created' | 'updated' | 'deleted' | 'approved' | 'rejected' | 'closed';
  targetTitle: string;
  timestamp: string;
}

export type AdminRole = 'super_admin' | 'moderator';

export interface Submission extends Omit<Opportunity, 'trackCount' | 'viewCount' | 'status' | 'publishAt' | 'verified'> {
  id: string; // Keep ID since Omit removed it if we omit it, wait Omit didn't remove id.
  submittedBy: string;
  moderationStatus: 'pending' | 'flagged' | 'approved' | 'rejected';
  internalNote?: string;
}

export interface UserProfile {
  name: string;
  college?: string;
  branch?: string;
  graduationYear?: string;
}

export interface StudentNotificationPrefs {
  deadlineReminders: boolean;
  interviewReminders: boolean;
  weeklyDigest: boolean;
  moderationUpdates: boolean;
}

export interface AdminNotificationPrefs {
  newSubmissions: boolean;
  closingDigest: boolean;
  auditLog: boolean;
}
