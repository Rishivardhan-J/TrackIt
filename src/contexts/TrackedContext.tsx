import * as React from "react";
import { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { getTrackedByUser, trackOpportunity, updateTrackedStatus, updateTrackedNotes, removeTracked } from "../lib/dataService";
import type { TrackedOpportunity, Opportunity, PipelineStatus } from "../types";

interface TrackedContextType {
  tracked: (TrackedOpportunity & { opportunity: Opportunity })[];
  loading: boolean;
  refreshTracked: () => Promise<void>;
  track: (opportunityId: string, status?: PipelineStatus) => Promise<void>;
  updateStatus: (trackId: string, status: PipelineStatus) => Promise<void>;
  updateNotes: (trackId: string, notes: string) => Promise<void>;
  remove: (trackId: string) => Promise<void>;
}

const TrackedContext = createContext<TrackedContextType | undefined>(undefined);

export function TrackedProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [tracked, setTracked] = useState<(TrackedOpportunity & { opportunity: Opportunity })[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshTracked = async () => {
    if (!user) return;
    const data = await getTrackedByUser(user.email);
    setTracked(data);
    setLoading(false);
  };

  useEffect(() => {
    if (user?.email) {
      setLoading(true);
      refreshTracked();
    } else {
      setTracked([]);
      setLoading(false);
    }
  }, [user]);

  const track = async (opportunityId: string, status?: PipelineStatus) => {
    if (!user) return;
    await trackOpportunity(user.email, opportunityId, status);
    await refreshTracked(); // Re-fetch to get the populated opportunity data
  };

  const updateStatus = async (trackId: string, status: PipelineStatus) => {
    // Optimistic UI
    setTracked(prev => prev.map(t => t.id === trackId ? { ...t, status } : t));
    await updateTrackedStatus(trackId, status);
  };

  const updateNotes = async (trackId: string, notes: string) => {
    setTracked(prev => prev.map(t => t.id === trackId ? { ...t, notes } : t));
    await updateTrackedNotes(trackId, notes);
  };

  const remove = async (trackId: string) => {
    setTracked(prev => prev.filter(t => t.id !== trackId));
    await removeTracked(trackId);
  };

  return (
    <TrackedContext.Provider value={{ tracked, loading, refreshTracked, track, updateStatus, updateNotes, remove }}>
      {children}
    </TrackedContext.Provider>
  );
}

export function useTracked() {
  const context = useContext(TrackedContext);
  if (context === undefined) {
    throw new Error("useTracked must be used within a TrackedProvider");
  }
  return context;
}
