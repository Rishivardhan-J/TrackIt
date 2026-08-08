import * as React from "react";
import { useAuth } from "../../contexts/AuthContext";
import { getTrackedByUser } from "../../lib/dataService";
import type { TrackedOpportunity, Opportunity } from "../../types";
import { StatCard } from "../../components/ui/StatCard";
import { Card } from "../../components/ui/Card";
import { OrgBadge } from "../../components/ui/OrgBadge";
import { CountdownBadge } from "../../components/ui/CountdownBadge";
import { Skeleton } from "../../components/ui/Skeleton";
import { EmptyState } from "../../components/ui/EmptyState";
import { IconBriefcaseOff } from "@tabler/icons-react";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function StudentDashboard() {
  const { user } = useAuth();
  const [tracked, setTracked] = React.useState<(TrackedOpportunity & { opportunity: Opportunity })[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (user?.email) {
      getTrackedByUser(user.email).then(data => {
        setTracked(data);
        setLoading(false);
      });
    }
  }, [user]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 max-w-6xl mx-auto h-full">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  // Derived states
  const now = Date.now();
  
  // Pipeline counts
  const pipeline = {
    interested: tracked.filter(t => t.status === 'interested').length,
    applied: tracked.filter(t => t.status === 'applied').length,
    interview: tracked.filter(t => t.status === 'interview').length,
    accepted: tracked.filter(t => t.status === 'accepted').length,
  };

  const closingSoonest = [...tracked]
    .map(t => t.opportunity)
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .filter(opp => {
      const ms = new Date(opp.deadline).getTime() - now;
      return ms > 0 && ms < 7 * 24 * 60 * 60 * 1000; // Next 7 days
    });

  const closing48hCount = closingSoonest.filter(opp => {
    const ms = new Date(opp.deadline).getTime() - now;
    return ms < 48 * 60 * 60 * 1000;
  }).length;

  const upcomingInterviews = tracked
    .filter(t => t.status === 'interview' && t.interviewDate && new Date(t.interviewDate).getTime() > now)
    .sort((a, b) => new Date(a.interviewDate!).getTime() - new Date(b.interviewDate!).getTime());

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto h-full pb-12">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
          {getGreeting()}, {user?.email.split('@')[0]}
        </h1>
        <p className="text-[14px] text-text-secondary">
          You have <span className="font-medium text-text-primary tabular-nums">{closing48hCount}</span> deadlines closing within 48 hours.
        </p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Tracked" value={tracked.length} />
        <StatCard label="Active Applications" value={pipeline.applied + pipeline.interview} />
        <StatCard label="Interviews" value={pipeline.interview} />
        <StatCard label="Closing < 48h" value={closing48hCount} className={closing48hCount > 0 ? 'border-danger/30 bg-danger-bg/5' : ''} />
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Dominant Panel 1: Closing Soon List */}
        <Card className="lg:col-span-2 p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">Closing Soon</h2>
          </div>
          <div className="flex flex-col gap-2">
            {closingSoonest.length === 0 ? (
              <EmptyState 
                icon={<IconBriefcaseOff size={24} />} 
                title="No upcoming deadlines" 
                description="You don't have any tracked opportunities closing in the next 7 days." 
              />
            ) : (
              closingSoonest.slice(0, 5).map(opp => (
                <div key={opp.id} className="flex items-center justify-between p-3 rounded bg-surface-2 border border-border hover:border-border-strong transition-colors cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <OrgBadge name={opp.orgName} size="md" />
                    <div className="flex flex-col">
                      <span className="text-[13px] font-semibold text-text-primary group-hover:text-accent transition-colors">{opp.title}</span>
                      <span className="text-[12px] text-text-secondary">{opp.orgName}</span>
                    </div>
                  </div>
                  <CountdownBadge deadline={opp.deadline} />
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Dominant Panel 2: Pipeline Funnel */}
        <Card className="p-5 flex flex-col gap-6">
          <h2 className="text-[15px] font-semibold">Application Pipeline</h2>
          <PipelineFunnel counts={pipeline} />
        </Card>

        {/* Upcoming This Week */}
        <Card className="lg:col-span-3 p-5 flex flex-col gap-4 bg-surface-2/50">
          <h2 className="text-[15px] font-semibold">Upcoming Interviews & Events</h2>
          {upcomingInterviews.length === 0 ? (
             <div className="text-[13px] text-text-muted">No upcoming events scheduled.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {upcomingInterviews.map(t => (
                <div key={t.id} className="p-4 rounded-card bg-surface-1 border border-border flex flex-col gap-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <OrgBadge name={t.opportunity.orgName} size="sm" />
                      <span className="text-[13px] font-semibold">{t.opportunity.orgName}</span>
                    </div>
                    <span className="text-[11px] font-medium text-warn px-2 py-0.5 rounded bg-warn-bg">Interview</span>
                  </div>
                  <div>
                    <div className="text-[13px] text-text-primary font-medium">{t.opportunity.title}</div>
                    <div className="text-[12px] text-text-secondary mt-1 tabular-nums">
                      {new Date(t.interviewDate!).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at {new Date(t.interviewDate!).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

// Simple Pipeline Funnel Component
function PipelineFunnel({ counts }: { counts: { interested: number, applied: number, interview: number, accepted: number } }) {
  const total = counts.interested + counts.applied + counts.interview + counts.accepted || 1;
  const getWidth = (val: number) => `${Math.max(val / total * 100, 5)}%`;

  return (
    <div className="flex flex-col gap-5 w-full h-full justify-center pb-2">
      <div className="flex w-full h-8 rounded overflow-hidden shadow-sm gap-1 bg-surface-2 p-1">
        <div style={{ width: getWidth(counts.interested) }} className="bg-surface-3 rounded-sm transition-all h-full" title="Interested" />
        <div style={{ width: getWidth(counts.applied) }} className="bg-accent-dim rounded-sm transition-all h-full" title="Applied" />
        <div style={{ width: getWidth(counts.interview) }} className="bg-warn-bg rounded-sm transition-all h-full" title="Interview" />
        <div style={{ width: getWidth(counts.accepted) }} className="bg-safe-bg rounded-sm transition-all h-full" title="Accepted" />
      </div>
      <div className="flex justify-between w-full text-[11px] font-medium px-1">
        <div className="flex flex-col items-start gap-1">
          <span className="text-text-secondary">Interested</span>
          <span className="text-text-primary tabular-nums text-[14px]">{counts.interested}</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="text-text-secondary">Applied</span>
          <span className="text-accent tabular-nums text-[14px]">{counts.applied}</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="text-text-secondary">Interview</span>
          <span className="text-warn tabular-nums text-[14px]">{counts.interview}</span>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-text-secondary">Accepted</span>
          <span className="text-safe tabular-nums text-[14px]">{counts.accepted}</span>
        </div>
      </div>
    </div>
  );
}
