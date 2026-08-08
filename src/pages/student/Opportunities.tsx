import * as React from "react";
import { Link } from "react-router-dom";
import { getOpportunities } from "../../lib/dataService";
import type { Opportunity } from "../../types";
import { Card } from "../../components/ui/Card";
import { OrgBadge } from "../../components/ui/OrgBadge";
import { CountdownBadge } from "../../components/ui/CountdownBadge";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { cn } from "../../lib/utils";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { EmptyState } from "../../components/ui/EmptyState";
import { IconSearch, IconAdjustmentsHorizontal, IconBriefcaseOff } from "@tabler/icons-react";

export function OpportunitiesBrowse() {
  const [opportunities, setOpportunities] = React.useState<Opportunity[]>([]);
  const [loading, setLoading] = React.useState(true);
  
  // Filter states
  const [search, setSearch] = React.useState("");
  const [type, setType] = React.useState<'all' | 'internship' | 'hackathon'>('all');
  const [compensation, setCompensation] = React.useState<'all' | 'paid' | 'unpaid'>('all');
  const [location, setLocation] = React.useState<'all' | 'remote' | 'onsite' | 'hybrid'>('all');
  const [selectedTags, setSelectedTags] = React.useState<string[]>([]);
  const [sortBy, setSortBy] = React.useState<'deadline' | 'newest' | 'tracked'>('deadline');
  
  // Mobile filter toggle
  const [showFilters, setShowFilters] = React.useState(false);

  React.useEffect(() => {
    getOpportunities().then(data => {
      setOpportunities(data);
      setLoading(false);
    });
  }, []);

  const allTags = React.useMemo(() => {
    const tags = new Set<string>();
    opportunities.forEach(o => o.tags.forEach(t => tags.add(t)));
    return Array.from(tags).sort();
  }, [opportunities]);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const clearFilters = () => {
    setSearch("");
    setType("all");
    setCompensation("all");
    setLocation("all");
    setSelectedTags([]);
  };

  const filteredAndSorted = React.useMemo(() => {
    let result = opportunities.filter(opp => {
      const matchSearch = opp.title.toLowerCase().includes(search.toLowerCase()) || opp.orgName.toLowerCase().includes(search.toLowerCase());
      const matchType = type === 'all' || opp.type === type;
      const matchComp = compensation === 'all' || opp.compensation.type === compensation;
      const matchLoc = location === 'all' || opp.location.type === location;
      const matchTags = selectedTags.length === 0 || selectedTags.some(tag => opp.tags.includes(tag));
      
      return matchSearch && matchType && matchComp && matchLoc && matchTags;
    });

    result.sort((a, b) => {
      if (sortBy === 'deadline') {
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      }
      if (sortBy === 'newest') {
        return new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime();
      }
      if (sortBy === 'tracked') {
        return b.trackCount - a.trackCount;
      }
      return 0;
    });

    return result;
  }, [opportunities, search, type, compensation, location, selectedTags, sortBy]);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 max-w-7xl mx-auto h-full pb-12">
        <div className="h-16 mb-4"></div>
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <aside className="hidden md:flex w-64 flex-shrink-0 flex-col gap-6"></aside>
          <div className="flex-1 w-full grid grid-cols-1 xl:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto h-full pb-12">
      {/* Header & Main Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Opportunities</h1>
          <p className="text-[14px] text-text-secondary mt-1">Discover internships and hackathons.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-full md:w-64">
            <IconSearch className="absolute left-3 top-2.5 h-4 w-4 text-text-muted" />
            <Input 
              placeholder="Search roles, companies..." 
              className="pl-9"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden flex items-center justify-center h-10 w-10 rounded-btn border border-border bg-surface-2 text-text-secondary"
          >
            <IconAdjustmentsHorizontal className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Filters Sidebar */}
        <aside className={cn("w-full md:w-64 flex-shrink-0 flex-col gap-6 md:flex", showFilters ? "flex" : "hidden")}>
          
          {/* Type Filter */}
          <div className="flex flex-col gap-3">
            <h3 className="text-[13px] font-semibold text-text-primary uppercase tracking-wider">Type</h3>
            <div className="flex bg-surface-2 p-1 rounded-btn border border-border">
              {(['all', 'internship', 'hackathon'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={cn(
                    "flex-1 text-[12px] font-medium py-1.5 rounded transition-colors capitalize",
                    type === t ? "bg-surface-3 text-text-primary shadow-sm" : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Location Filter */}
          <div className="flex flex-col gap-3">
            <h3 className="text-[13px] font-semibold text-text-primary uppercase tracking-wider">Location</h3>
            <div className="flex bg-surface-2 p-1 rounded-btn border border-border">
              {(['all', 'remote', 'onsite', 'hybrid'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setLocation(t)}
                  className={cn(
                    "flex-1 text-[12px] font-medium py-1.5 rounded transition-colors capitalize",
                    location === t ? "bg-surface-3 text-text-primary shadow-sm" : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          
          {/* Compensation Filter */}
          <div className="flex flex-col gap-3">
            <h3 className="text-[13px] font-semibold text-text-primary uppercase tracking-wider">Compensation</h3>
            <div className="flex bg-surface-2 p-1 rounded-btn border border-border">
              {(['all', 'paid', 'unpaid'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setCompensation(t)}
                  className={cn(
                    "flex-1 text-[12px] font-medium py-1.5 rounded transition-colors capitalize",
                    compensation === t ? "bg-surface-3 text-text-primary shadow-sm" : "text-text-secondary hover:text-text-primary"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Tags / Domains Filter */}
          <div className="flex flex-col gap-3">
            <h3 className="text-[13px] font-semibold text-text-primary uppercase tracking-wider">Domains</h3>
            <div className="flex flex-wrap gap-2">
              {allTags.map(tag => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={cn(
                      "px-3 py-1 text-[12px] font-medium rounded-full border transition-colors",
                      active 
                        ? "bg-accent-dim border-accent/50 text-accent"
                        : "bg-surface-1 border-border text-text-secondary hover:border-border-strong hover:text-text-primary"
                    )}
                  >
                    {tag}
                  </button>
                )
              })}
            </div>
          </div>
        </aside>

        {/* Results Area */}
        <div className="flex-1 flex flex-col gap-4 w-full">
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-text-secondary">
              Showing <span className="font-semibold text-text-primary tabular-nums">{filteredAndSorted.length}</span> results
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[12px] text-text-secondary hidden sm:inline">Sort by</span>
              <Select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-40 h-8 text-[12px] py-1"
              >
                <option value="deadline">Deadline Soonest</option>
                <option value="newest">Newest Posted</option>
                <option value="tracked">Most Tracked</option>
              </Select>
            </div>
          </div>

          {filteredAndSorted.length === 0 ? (
            <Card className="flex flex-col items-center justify-center py-20 gap-4 mt-4 border-dashed bg-transparent">
              <EmptyState 
                icon={<IconBriefcaseOff size={32} />} 
                title="No opportunities found" 
                description="Try adjusting your filters or search query." 
                action={
                  <button 
                    onClick={clearFilters}
                    className="text-[13px] font-medium text-accent hover:text-accent/80 transition-colors mt-2 cursor-pointer"
                  >
                    Clear all filters
                  </button>
                }
              />
            </Card>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {filteredAndSorted.map(opp => (
                <Link key={opp.id} to={`/student/opportunities/${opp.id}`} className="block outline-none">
                  <Card className="p-4 flex flex-col gap-4 group cursor-pointer hover:-translate-y-0.5 transition-all duration-200 min-h-[140px]">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex gap-3 items-start">
                        <OrgBadge name={opp.orgName} size="lg" className="mt-0.5" />
                        <div className="flex flex-col gap-0.5">
                          <h3 className="text-[15px] font-semibold text-text-primary group-hover:text-accent transition-colors leading-snug line-clamp-1">{opp.title}</h3>
                          <div className="flex items-center gap-2 text-[13px] text-text-secondary">
                            <span>{opp.orgName}</span>
                            {opp.verified && (
                              <span className="w-3.5 h-3.5 rounded-full bg-safe/20 text-safe flex items-center justify-center text-[8px]" title="Verified">✓</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <CountdownBadge deadline={opp.deadline} className="shrink-0" />
                    </div>

                    <div className="flex flex-wrap gap-2 mt-auto">
                      <span className="inline-flex items-center rounded-sm bg-surface-2 px-2 py-1 text-[11px] font-medium text-text-primary border border-border">
                        {opp.compensation.amount || "Unpaid"}
                      </span>
                      <span className="inline-flex items-center rounded-sm bg-surface-2 px-2 py-1 text-[11px] font-medium text-text-secondary border border-border capitalize">
                        {opp.location.type} {opp.location.city ? `• ${opp.location.city}` : ''}
                      </span>
                      {opp.tags.slice(0, 2).map(tag => (
                        <span key={tag} className="inline-flex items-center rounded-sm bg-surface-2 px-2 py-1 text-[11px] font-medium text-text-secondary border border-border">
                          {tag}
                        </span>
                      ))}
                      {opp.tags.length > 2 && (
                        <span className="inline-flex items-center rounded-sm bg-surface-2 px-2 py-1 text-[11px] font-medium text-text-muted border border-border">
                          +{opp.tags.length - 2}
                        </span>
                      )}
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
