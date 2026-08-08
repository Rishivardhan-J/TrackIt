import * as React from "react";
import { Link, useNavigate } from "react-router-dom";
import { MOCK_OPPORTUNITIES } from "../../data/opportunities";
import { checkAndExpireListings, deleteOpportunity, duplicateOpportunity } from "../../lib/dataService";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Checkbox } from "../../components/ui/Checkbox";
import { EmptyState } from "../../components/ui/EmptyState";
import { AnalyticsPanel } from "../../components/admin/AnalyticsPanel";
import { IconEdit, IconCopy, IconTrash, IconSearch, IconTrendingUp } from "@tabler/icons-react";
import { cn } from "../../lib/utils";
import { format } from "date-fns";

import { useAuth } from "../../contexts/AuthContext";

export function ManageListings() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isSuperAdmin = user?.adminRole === 'super_admin';
  const [listings, setListings] = React.useState(MOCK_OPPORTUNITIES);
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());

  const [filterStatus, setFilterStatus] = React.useState<'all' | 'live' | 'draft' | 'closed'>('all');
  const [search, setSearch] = React.useState("");
  const [analyticsFor, setAnalyticsFor] = React.useState<any>(null);

  // Auto-expire on mount
  React.useEffect(() => {
    checkAndExpireListings().then(() => {
      setListings([...MOCK_OPPORTUNITIES]);
    });
  }, []);

  const handleDuplicate = async (id: string) => {
    await duplicateOpportunity(id);
    setListings([...MOCK_OPPORTUNITIES]);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this listing? This action cannot be undone.")) {
      await deleteOpportunity(id);
      setListings([...MOCK_OPPORTUNITIES]);
      const newSel = new Set(selectedIds);
      newSel.delete(id);
      setSelectedIds(newSel);
    }
  };

  const toggleSelect = (id: string) => {
    const newSel = new Set(selectedIds);
    if (newSel.has(id)) newSel.delete(id);
    else newSel.add(id);
    setSelectedIds(newSel);
  };

  const toggleAll = () => {
    if (selectedIds.size === filteredListings.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredListings.map(l => l.id)));
    }
  };

  const handleBulkDelete = async () => {
    if (confirm(`Are you sure you want to delete ${selectedIds.size} listings?`)) {
      for (const id of Array.from(selectedIds)) {
        await deleteOpportunity(id);
      }
      setListings([...MOCK_OPPORTUNITIES]);
      setSelectedIds(new Set());
    }
  };

  const filteredListings = listings.filter(l => {
    if (filterStatus !== 'all' && l.status !== filterStatus) return false;
    if (search && !l.title.toLowerCase().includes(search.toLowerCase()) && !l.orgName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto h-full pb-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Manage Listings</h1>
          <p className="text-[14px] text-text-secondary mt-1">Create, edit, and track the status of all opportunities.</p>
        </div>
        <Link to="/admin/post">
          <Button>Post Opportunity</Button>
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-surface-1 p-3 rounded-card border border-border">
        <div className="relative w-full max-w-sm">
          <IconSearch className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search listings..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-surface-2 border border-border rounded-input py-1.5 pl-9 pr-3 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent transition-all outline-none"
          />
        </div>

        <div className="flex gap-2">
          {['all', 'live', 'draft', 'closed'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status as any)}
              className={cn(
                "px-3 py-1.5 rounded-full text-[12px] font-medium capitalize transition-colors border",
                filterStatus === status ? "bg-text-primary text-surface-1 border-transparent" : "bg-surface-2 text-text-secondary border-border hover:text-text-primary"
              )}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <Card className="p-0 overflow-hidden border-border bg-surface-1 relative">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-surface-2/50 border-b border-border text-[12px] uppercase tracking-wider text-text-secondary">
                <th className="p-4 w-12"><Checkbox checked={selectedIds.size > 0 && selectedIds.size === filteredListings.length} onCheckedChange={toggleAll} /></th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Opportunity</th>
                <th className="p-4 font-medium">Deadline</th>
                <th className="p-4 font-medium">Metrics</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredListings.map(l => (
                <tr key={l.id} className={cn("border-b border-border/50 hover:bg-surface-2/30 transition-colors", selectedIds.has(l.id) && "bg-accent/5")}>
                  <td className="p-4"><Checkbox checked={selectedIds.has(l.id)} onCheckedChange={() => toggleSelect(l.id)} /></td>
                  <td className="p-4">
                    <Badge variant={l.status === 'live' ? 'safe' : 'neutral'} className="capitalize px-2 py-0.5">
                      {l.status}
                    </Badge>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col">
                      <span className="font-semibold text-text-primary">{l.title}</span>
                      <span className="text-text-secondary text-[12px]">{l.orgName}</span>
                    </div>
                  </td>
                  <td className="p-4 text-text-secondary whitespace-nowrap">
                    {format(new Date(l.deadline), "MMM d, yyyy")}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-4 text-[12px] text-text-secondary">
                      <span title="Views">👁 {l.viewCount}</span>
                      <span title="Tracked">📍 {l.trackCount}</span>
                    </div>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end items-center gap-2">
                      <button onClick={() => setAnalyticsFor(l)} className="p-1.5 text-text-secondary hover:text-text-primary bg-surface-2 hover:bg-surface-3 rounded transition-colors" title="Analytics">
                        <IconTrendingUp className="w-4 h-4" />
                      </button>
                      <button onClick={() => navigate(`/admin/opportunities/${l.id}/edit`)} className="p-1.5 text-text-secondary hover:text-text-primary bg-surface-2 hover:bg-surface-3 rounded transition-colors" title="Edit">
                        <IconEdit className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDuplicate(l.id)} className="p-1.5 text-text-secondary hover:text-text-primary bg-surface-2 hover:bg-surface-3 rounded transition-colors" title="Duplicate">
                        <IconCopy className="w-4 h-4" />
                      </button>
                      {isSuperAdmin && (
                        <button onClick={() => handleDelete(l.id)} className="p-1.5 text-danger/70 hover:text-danger bg-danger-bg hover:bg-danger-bg/80 rounded transition-colors" title="Delete">
                          <IconTrash className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredListings.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <EmptyState 
                      icon={<IconSearch size={24} />} 
                      title="No listings found" 
                      description="No opportunities match your current filters or search query." 
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Bulk Action Bar */}
        <div className={cn(
          "absolute bottom-0 left-0 right-0 bg-surface-3 border-t border-border p-3 flex items-center justify-between transition-transform duration-300 ease-in-out z-10",
          selectedIds.size > 0 ? "translate-y-0" : "translate-y-full"
        )}>
          <div className="flex items-center gap-2 px-2 text-[13px] font-medium">
            <span className="w-5 h-5 flex items-center justify-center bg-accent text-accent-fg rounded-full text-[11px]">{selectedIds.size}</span>
            Selected
          </div>
          <div className="flex gap-2">
            {isSuperAdmin && (
              <Button variant="secondary" size="sm" onClick={handleBulkDelete} className="hover:bg-danger-bg hover:text-danger hover:border-danger transition-colors">
                Delete Selected
              </Button>
            )}
            <Button size="sm">
              Bulk Edit Tags
            </Button>
          </div>
        </div>
      </Card>
      {analyticsFor && (
        <AnalyticsPanel 
          opportunityId={analyticsFor.id} 
          title={analyticsFor.title} 
          onClose={() => setAnalyticsFor(null)} 
        />
      )}
    </div>
  );
}
