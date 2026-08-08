import * as React from "react";
import { useParams, Link } from "react-router-dom";
import { getOpportunityById, getComments } from "../../lib/dataService";
import { useTracked } from "../../contexts/TrackedContext";
import type { Opportunity, PipelineStatus } from "../../types";
import { Card } from "../../components/ui/Card";
import { OrgBadge } from "../../components/ui/OrgBadge";
import { CountdownBadge } from "../../components/ui/CountdownBadge";
import { Button } from "../../components/ui/Button";
import { Skeleton, SkeletonCard } from "../../components/ui/Skeleton";
import { Select } from "../../components/ui/Select";
import { IconArrowLeft, IconExternalLink, IconMapPin, IconCash, IconClock, IconSend } from "@tabler/icons-react";
import { Textarea } from "../../components/ui/Textarea";

export function OpportunityDetail() {
  const { id } = useParams();
  const { tracked, track, updateStatus } = useTracked();
  
  const [opp, setOpp] = React.useState<Opportunity | null>(null);
  const [comments, setComments] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (id) {
      setLoading(true);
      Promise.all([getOpportunityById(id), getComments(id)])
        .then(([oppData, commentsData]) => {
          setOpp(oppData);
          setComments(commentsData);
          setLoading(false);
        });
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 max-w-5xl mx-auto h-full pb-24">
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-16 w-1/2" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-6">
          <div className="lg:col-span-2 flex flex-col gap-6">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
          <div className="flex flex-col gap-6">
            <SkeletonCard />
          </div>
        </div>
      </div>
    );
  }

  if (!opp) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <h2 className="text-xl font-semibold">Opportunity not found</h2>
        <Link to="/student/opportunities">
          <Button variant="secondary">Back to Browse</Button>
        </Link>
      </div>
    );
  }

  const trackedItem = tracked.find(t => t.opportunityId === opp.id);
  const isTracked = !!trackedItem;

  return (
    <div className="max-w-6xl mx-auto h-full pb-12 flex flex-col gap-6">
      <Link to="/student/opportunities" className="inline-flex items-center gap-2 text-[13px] text-text-secondary hover:text-text-primary transition-colors w-fit">
        <IconArrowLeft className="w-4 h-4" /> Back to opportunities
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Main Content Column */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <OrgBadge name={opp.orgName} size="lg" />
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-semibold tracking-tight text-text-primary">{opp.title}</h1>
                  {opp.verified && (
                    <span className="w-4 h-4 rounded-full bg-safe/20 text-safe flex items-center justify-center text-[10px]" title="Verified">✓</span>
                  )}
                </div>
                <span className="text-[15px] text-text-secondary">{opp.orgName}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-2">
            <span className="inline-flex items-center rounded bg-surface-2 px-2.5 py-1 text-[12px] font-medium border border-border uppercase tracking-wider text-text-secondary">
              {opp.type}
            </span>
            {opp.tags.map(tag => (
              <span key={tag} className="inline-flex items-center rounded bg-surface-2 px-2.5 py-1 text-[12px] font-medium border border-border">
                {tag}
              </span>
            ))}
          </div>

          <section className="flex flex-col gap-3 mt-4">
            <h2 className="text-lg font-semibold border-b border-border pb-2">Description</h2>
            <p className="text-[14px] leading-relaxed text-text-secondary whitespace-pre-line">
              {opp.description}
            </p>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold border-b border-border pb-2">Eligibility</h2>
            <p className="text-[14px] leading-relaxed text-text-secondary whitespace-pre-line">
              {opp.eligibility}
            </p>
          </section>

          <section className="flex flex-col gap-4 mt-8">
            <h2 className="text-lg font-semibold border-b border-border pb-2">Community Tips</h2>
            <div className="flex flex-col gap-4">
              <div className="flex gap-3 items-start">
                <div className="w-8 h-8 rounded-full bg-surface-3 flex items-center justify-center shrink-0">
                  <span className="text-[11px] font-medium">ME</span>
                </div>
                <div className="flex-1 relative">
                  <Textarea placeholder="Share a tip or ask a question..." className="min-h-[80px] text-[13px] pb-10" />
                  <Button size="sm" className="absolute bottom-2 right-2 h-7 px-3 text-[11px] gap-1">
                    <IconSend className="w-3 h-3" /> Post
                  </Button>
                </div>
              </div>
              
              {comments.map(c => (
                <div key={c.id} className="flex gap-3 items-start mt-2">
                  <div className="w-8 h-8 rounded-full bg-surface-2 flex items-center justify-center shrink-0 border border-border">
                    <span className="text-[11px] font-medium text-text-secondary">{c.author.charAt(0)}</span>
                  </div>
                  <div className="flex flex-col gap-1 bg-surface-1 p-3 rounded-card border border-border w-full">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-medium text-text-primary">{c.author}</span>
                        <span className="text-[11px] text-text-muted px-1.5 py-0.5 rounded bg-surface-2">{c.role}</span>
                      </div>
                      <span className="text-[11px] text-text-muted">{new Date(c.date).toLocaleDateString()}</span>
                    </div>
                    <p className="text-[13px] text-text-secondary mt-1">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>

        {/* Sticky Sidebar */}
        <div className="lg:col-span-1">
          <Card className="p-5 flex flex-col gap-6 sticky top-24">
            <div className="flex flex-col items-center text-center gap-2 pb-4 border-b border-border">
              <span className="text-[12px] font-medium text-text-secondary uppercase tracking-wider">Deadline</span>
              <CountdownBadge deadline={opp.deadline} className="text-lg px-4 py-2 scale-110" />
            </div>

            <div className="flex flex-col gap-3">
              {!isTracked ? (
                <Button 
                  className="w-full justify-center" 
                  onClick={() => track(opp.id, 'interested')}
                >
                  Track this Opportunity
                </Button>
              ) : (
                <div className="flex flex-col gap-2">
                  <span className="text-[11px] text-text-secondary uppercase tracking-wider font-semibold">Pipeline Status</span>
                  <Select 
                    value={trackedItem.status} 
                    onChange={(e) => updateStatus(trackedItem.id, e.target.value as PipelineStatus)}
                    className="w-full font-medium"
                  >
                    <option value="interested">Interested</option>
                    <option value="applied">Applied</option>
                    <option value="interview">Interview</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                  </Select>
                </div>
              )}
              
              <Button variant="secondary" className="w-full justify-center gap-2" onClick={() => window.open('#', '_blank')}>
                Apply Externally <IconExternalLink className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex flex-col gap-3 pt-4 border-t border-border">
              <div className="flex items-center gap-3 text-[13px] text-text-secondary">
                <IconCash className="w-4 h-4 text-text-muted shrink-0" />
                <span className="font-medium text-text-primary">{opp.compensation.amount || "Unpaid"}</span>
              </div>
              {opp.compensation.details && (
                <div className="pl-7 text-[12px] text-text-muted -mt-2">{opp.compensation.details}</div>
              )}
              
              <div className="flex items-center gap-3 text-[13px] text-text-secondary">
                <IconMapPin className="w-4 h-4 text-text-muted shrink-0" />
                <span className="capitalize">{opp.location.type}</span>
                {opp.location.city && <span>• {opp.location.city}</span>}
              </div>
              
              <div className="flex items-center gap-3 text-[13px] text-text-secondary">
                <IconClock className="w-4 h-4 text-text-muted shrink-0" />
                <span>Posted {new Date(opp.postedAt).toLocaleDateString()}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
