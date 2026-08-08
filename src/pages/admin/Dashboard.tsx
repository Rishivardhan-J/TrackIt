import * as React from "react";
import { Link } from "react-router-dom";
import { StatCard } from "../../components/ui/StatCard";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Skeleton } from "../../components/ui/Skeleton";
import { IconPlus, IconActivity } from "@tabler/icons-react";
import { MOCK_OPPORTUNITIES, MOCK_ACTIVITY_LOG } from "../../data/opportunities";
import { cn } from "../../lib/utils";
import { formatDistanceToNow } from "date-fns";

export function AdminDashboard() {
  const [stats, setStats] = React.useState({ live: 0, closing: 0, pending: 0, students: 0 });
  const [activity, setActivity] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      const live = MOCK_OPPORTUNITIES.filter(o => o.status === 'live').length;
      const closing = MOCK_OPPORTUNITIES.filter(o => o.status === 'live' && new Date(o.deadline).getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000).length;
      
      setStats({
        live,
        closing,
        pending: 4, // Mock pending submissions
        students: 248 // Mock students count
      });
      setActivity(MOCK_ACTIVITY_LOG.slice(0, 8));
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 max-w-6xl mx-auto h-full pb-8">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-2">
          <Skeleton className="h-[220px] lg:col-span-1" />
          <Skeleton className="h-[400px] lg:col-span-2" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto h-full pb-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Overview</h1>
        <p className="text-[14px] text-text-secondary mt-1">Manage listings and view platform activity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Live Listings" value={stats.live.toString()} subtext="+12 this week" />
        <StatCard label="Closing This Week" value={stats.closing.toString()} />
        <StatCard label="Pending Submissions" value={stats.pending.toString()} />
        <StatCard label="Total Students" value={stats.students.toString()} subtext="+8 this week" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-2">
        
        {/* Post CTA Widget */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          <Card className="p-6 flex flex-col items-center text-center justify-center min-h-[220px] bg-gradient-to-br from-surface-2 to-surface-1 border-accent/20">
            <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mb-4 text-accent">
              <IconPlus className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-semibold text-text-primary mb-2">Create Listing</h2>
            <p className="text-[13px] text-text-secondary mb-6 leading-relaxed">
              Post a new internship or hackathon to the student platform.
            </p>
            <Link to="/admin/post" className="w-full">
              <Button className="w-full justify-center shadow-sm">Post Opportunity</Button>
            </Link>
          </Card>
        </div>

        {/* Activity Feed */}
        <Card className="lg:col-span-2 p-0 overflow-hidden flex flex-col min-h-[400px]">
          <div className="p-4 border-b border-border bg-surface-2/30">
            <h2 className="font-semibold text-text-primary flex items-center gap-2">
              <IconActivity className="w-4 h-4 text-text-secondary" /> Recent Activity
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-0">
            {activity.map((act, i) => (
              <div key={act.id} className={cn("p-4 flex gap-4 items-start", i !== activity.length - 1 && "border-b border-border/50")}>
                <div className="mt-1">
                  {act.action === 'created' && <div className="w-2 h-2 rounded-full bg-accent mt-1.5" />}
                  {act.action === 'closed' && <div className="w-2 h-2 rounded-full bg-danger mt-1.5" />}
                  {act.action === 'updated' && <div className="w-2 h-2 rounded-full bg-text-muted mt-1.5" />}
                  {act.action === 'approved' && <div className="w-2 h-2 rounded-full bg-safe mt-1.5" />}
                  {act.action === 'deleted' && <div className="w-2 h-2 rounded-full bg-danger mt-1.5" />}
                </div>
                <div className="flex-1">
                  <p className="text-[14px] text-text-primary">
                    <span className="font-medium">{act.actor}</span> {act.action} <span className="font-medium">'{act.targetTitle}'</span>
                  </p>
                  <p className="text-[12px] text-text-muted mt-1">
                    {formatDistanceToNow(new Date(act.timestamp), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}
            {activity.length === 0 && (
              <div className="p-8 text-center text-text-secondary text-[13px]">No recent activity.</div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
