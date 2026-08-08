import * as React from "react";
import { useNavigate } from "react-router-dom";
import { getSubmissions, approveSubmission, rejectSubmission, flagSubmission } from "../../lib/dataService";
import type { Submission } from "../../types";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Textarea } from "../../components/ui/Textarea";
import { Skeleton } from "../../components/ui/Skeleton";
import { EmptyState } from "../../components/ui/EmptyState";
import { IconCheck, IconX, IconFlag, IconEdit, IconSearch } from "@tabler/icons-react";
import { cn } from "../../lib/utils";
import { formatDistanceToNow } from "date-fns";

export function ModerationQueue() {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = React.useState<Submission[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedSub, setSelectedSub] = React.useState<Submission | null>(null);
  
  const [rejectNote, setRejectNote] = React.useState("");
  const [isRejecting, setIsRejecting] = React.useState(false);
  const [actionLoading, setActionLoading] = React.useState(false);
  const [search, setSearch] = React.useState("");

  React.useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = () => {
    setLoading(true);
    getSubmissions().then(data => {
      setSubmissions(data);
      setLoading(false);
    });
  };

  const handleApprove = async (id: string) => {
    setActionLoading(true);
    await approveSubmission(id);
    setSelectedSub(null);
    fetchQueue();
    setActionLoading(false);
  };

  const handleApproveWithEdits = (sub: Submission) => {
    // Navigate to post form with state prefilled
    navigate('/admin/post', { state: { prefill: sub } });
  };

  const handleReject = async (id: string) => {
    if (!rejectNote.trim()) {
      alert("Please provide an internal note for rejection.");
      return;
    }
    setActionLoading(true);
    await rejectSubmission(id, rejectNote);
    setRejectNote("");
    setIsRejecting(false);
    setSelectedSub(null);
    fetchQueue();
    setActionLoading(false);
  };

  const handleFlag = async (id: string) => {
    setActionLoading(true);
    await flagSubmission(id);
    if (selectedSub?.id === id) {
      setSelectedSub(prev => prev ? { ...prev, moderationStatus: prev.moderationStatus === 'flagged' ? 'pending' : 'flagged' } : null);
    }
    fetchQueue();
    setActionLoading(false);
  };

  const filteredSubmissions = submissions.filter(s => 
    !search || s.title.toLowerCase().includes(search.toLowerCase()) || s.orgName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto h-full pb-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Moderation Queue</h1>
          <p className="text-[14px] text-text-secondary mt-1">Review and approve student-submitted opportunities.</p>
        </div>
      </div>

      <div className="bg-surface-1 p-3 rounded-card border border-border flex items-center max-w-sm">
        <div className="relative w-full">
          <IconSearch className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search submissions..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-surface-2 border border-border rounded-input py-1.5 pl-9 pr-3 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent transition-all outline-none"
          />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 relative">
        {/* Table View */}
        <div className={cn("flex-1 transition-all duration-300", selectedSub ? "lg:pr-[450px]" : "")}>
          <Card className="p-0 overflow-hidden border-border bg-surface-1">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-surface-2/50 border-b border-border text-[12px] uppercase tracking-wider text-text-secondary">
                    <th className="p-4 font-medium w-32">Status</th>
                    <th className="p-4 font-medium">Opportunity</th>
                    <th className="p-4 font-medium">Submitted By</th>
                    <th className="p-4 font-medium">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i} className="border-b border-border/50">
                        <td className="p-4"><Skeleton className="h-5 w-20 rounded-full" /></td>
                        <td className="p-4">
                          <Skeleton className="h-5 w-48 mb-1" />
                          <Skeleton className="h-3 w-32" />
                        </td>
                        <td className="p-4"><Skeleton className="h-4 w-32" /></td>
                        <td className="p-4"><Skeleton className="h-4 w-24" /></td>
                      </tr>
                    ))
                  ) : filteredSubmissions.length === 0 ? (
                    <tr>
                      <td colSpan={4}>
                        <EmptyState 
                          icon={<IconCheck size={24} className="text-safe" />} 
                          title="You're all caught up!" 
                          description="No pending submissions in the queue." 
                        />
                      </td>
                    </tr>
                  ) : (
                    filteredSubmissions.map(sub => (
                      <tr 
                        key={sub.id} 
                        onClick={() => { setSelectedSub(sub); setIsRejecting(false); }}
                        className={cn(
                          "border-b border-border/50 transition-colors cursor-pointer", 
                          selectedSub?.id === sub.id ? "bg-accent/5 border-l-2 border-l-accent" : "hover:bg-surface-2/30 border-l-2 border-l-transparent"
                        )}
                      >
                        <td className="p-4">
                          <Badge variant={sub.moderationStatus === 'flagged' ? 'warn' : 'neutral'} className="capitalize px-2 py-0.5">
                            {sub.moderationStatus}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex flex-col">
                            <span className="font-semibold text-text-primary">{sub.title}</span>
                            <span className="text-text-secondary text-[12px]">{sub.orgName}</span>
                          </div>
                        </td>
                        <td className="p-4 text-text-secondary">
                          {sub.submittedBy}
                        </td>
                        <td className="p-4 text-text-secondary whitespace-nowrap">
                          {formatDistanceToNow(new Date(sub.postedAt), { addSuffix: true })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Detail Review Side Panel */}
        {selectedSub && (
          <div className="fixed inset-y-0 right-0 w-[450px] bg-surface-1 border-l border-border shadow-2xl flex flex-col z-40 animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between p-4 border-b border-border bg-surface-1">
              <h2 className="font-medium text-text-primary">Review Submission</h2>
              <button onClick={() => setSelectedSub(null)} className="p-1 text-text-muted hover:text-text-primary rounded-full hover:bg-surface-2 transition-colors">
                <IconX className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-8">
              
              <div className="flex flex-col gap-2 bg-surface-2 p-4 rounded-card border border-border">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center text-[10px] text-accent font-bold uppercase">
                    {selectedSub.submittedBy.substring(0, 2)}
                  </div>
                  <span className="text-[12px] font-medium text-text-primary">{selectedSub.submittedBy}</span>
                  <span className="text-[12px] text-text-muted">submitted {formatDistanceToNow(new Date(selectedSub.postedAt), { addSuffix: true })}</span>
                </div>
                {selectedSub.moderationStatus === 'flagged' && (
                  <div className="flex items-center gap-2 text-[12px] text-warn bg-warn/10 p-2 rounded border border-warn/20 mt-2">
                    <IconFlag className="w-4 h-4" /> This submission is flagged for follow-up.
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-[11px] font-medium text-text-secondary uppercase tracking-wider mb-3">Core Details</h3>
                <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-[13px]">
                  <div><span className="text-text-muted block mb-0.5 text-[11px]">Title</span> <span className="text-text-primary">{selectedSub.title}</span></div>
                  <div><span className="text-text-muted block mb-0.5 text-[11px]">Organization</span> <span className="text-text-primary">{selectedSub.orgName}</span></div>
                  <div><span className="text-text-muted block mb-0.5 text-[11px]">Type</span> <span className="text-text-primary capitalize">{selectedSub.type}</span></div>
                  <div><span className="text-text-muted block mb-0.5 text-[11px]">Deadline</span> <span className="text-text-primary">{new Date(selectedSub.deadline).toLocaleDateString()}</span></div>
                  <div>
                    <span className="text-text-muted block mb-0.5 text-[11px]">Compensation</span> 
                    <span className="text-text-primary">{selectedSub.compensation.amount || selectedSub.compensation.type}</span>
                  </div>
                  <div>
                    <span className="text-text-muted block mb-0.5 text-[11px]">Location</span> 
                    <span className="text-text-primary capitalize">{selectedSub.location.type} {selectedSub.location.city ? `(${selectedSub.location.city})` : ''}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-text-muted block mb-0.5 text-[11px]">Link</span> 
                    <a href={selectedSub.link} target="_blank" rel="noreferrer" className="text-accent hover:underline break-all">{selectedSub.link}</a>
                  </div>
                  <div className="col-span-2">
                    <span className="text-text-muted block mb-0.5 text-[11px]">Tags</span> 
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedSub.tags.map(t => <span key={t} className="px-1.5 py-0.5 bg-surface-3 rounded text-[11px] text-text-secondary">{t}</span>)}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-[11px] font-medium text-text-secondary uppercase tracking-wider mb-3">Content</h3>
                <div className="space-y-4 text-[13px]">
                  <div>
                    <span className="text-text-muted block mb-1 text-[11px]">Description</span> 
                    <div className="p-3 bg-surface-2 rounded-card text-text-primary whitespace-pre-wrap">{selectedSub.description}</div>
                  </div>
                  <div>
                    <span className="text-text-muted block mb-1 text-[11px]">Eligibility</span> 
                    <div className="p-3 bg-surface-2 rounded-card text-text-primary whitespace-pre-wrap">{selectedSub.eligibility || <span className="text-text-muted italic">Not provided</span>}</div>
                  </div>
                </div>
              </div>
              
            </div>

            {/* Actions Bar */}
            <div className="p-4 border-t border-border bg-surface-1 flex flex-col gap-3">
              {isRejecting ? (
                <div className="flex flex-col gap-2 animate-in fade-in">
                  <Textarea 
                    placeholder="Internal note explaining rejection..." 
                    value={rejectNote} 
                    onChange={(e) => setRejectNote(e.target.value)}
                    className="min-h-[80px]"
                  />
                  <div className="flex gap-2 justify-end mt-1">
                    <Button variant="secondary" size="sm" onClick={() => setIsRejecting(false)}>Cancel</Button>
                    <Button variant="danger" size="sm" disabled={actionLoading || !rejectNote.trim()} onClick={() => handleReject(selectedSub.id)}>Confirm Reject</Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <Button className="flex-1 gap-2" disabled={actionLoading} onClick={() => handleApprove(selectedSub.id)}>
                      <IconCheck className="w-4 h-4" /> Approve As-Is
                    </Button>
                    <Button variant="secondary" className="flex-1 gap-2" disabled={actionLoading} onClick={() => handleApproveWithEdits(selectedSub)}>
                      <IconEdit className="w-4 h-4" /> Edit & Approve
                    </Button>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="secondary" className="flex-1 gap-2" disabled={actionLoading} onClick={() => handleFlag(selectedSub.id)}>
                      <IconFlag className={cn("w-4 h-4", selectedSub.moderationStatus === 'flagged' ? "fill-current text-warn" : "")} /> {selectedSub.moderationStatus === 'flagged' ? 'Unflag' : 'Flag'}
                    </Button>
                    <Button variant="secondary" className="flex-1 gap-2 text-danger hover:text-danger hover:bg-danger/10 border-transparent hover:border-danger/30" disabled={actionLoading} onClick={() => setIsRejecting(true)}>
                      <IconX className="w-4 h-4" /> Reject
                    </Button>
                  </div>
                </>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
