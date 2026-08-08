import * as React from "react";
import { getListingAnalytics } from "../../lib/dataService";
import { StatCard } from "../ui/StatCard";
import { IconX, IconTrendingUp } from "@tabler/icons-react";

interface AnalyticsPanelProps {
  opportunityId: string;
  title: string;
  onClose: () => void;
}

export function AnalyticsPanel({ opportunityId, title, onClose }: AnalyticsPanelProps) {
  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    setLoading(true);
    getListingAnalytics(opportunityId)
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [opportunityId]);

  return (
    <div className="fixed inset-y-0 right-0 w-[400px] bg-surface-1 border-l border-border shadow-2xl flex flex-col z-50 animate-in slide-in-from-right duration-300">
      <div className="flex items-center justify-between p-4 border-b border-border bg-surface-1">
        <div>
          <h2 className="font-medium text-text-primary flex items-center gap-2">
            <IconTrendingUp className="w-4 h-4 text-accent" /> Analytics
          </h2>
          <p className="text-[12px] text-text-secondary truncate max-w-[280px]">{title}</p>
        </div>
        <button onClick={onClose} className="p-1 text-text-muted hover:text-text-primary rounded-full hover:bg-surface-2 transition-colors">
          <IconX className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
        {loading ? (
          <div className="text-center text-text-secondary text-[13px] py-12">Loading analytics...</div>
        ) : !data ? (
          <div className="text-center text-text-secondary text-[13px] py-12">Failed to load data.</div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4">
              <StatCard label="Total Views" value={data.views} />
              <StatCard label="Tracked" value={data.tracks} />
              <div className="col-span-2">
                <StatCard label="Conversion Rate" value={`${data.ctr}%`} subtext="Percentage of views that resulted in tracking" />
              </div>
            </div>

            <div className="bg-surface-2 rounded-card p-4 border border-border">
              <h3 className="text-[12px] font-medium text-text-primary mb-4">Views over time (14 days)</h3>
              <div className="h-32 flex items-end justify-between gap-1 mt-4">
                {data.history.map((day: any, i: number) => {
                  const max = Math.max(...data.history.map((d: any) => d.views), 1);
                  const height = `${(day.views / max) * 100}%`;
                  return (
                    <div key={i} className="group relative flex-1 flex justify-center h-full">
                      <div 
                        className="w-full bg-accent/80 hover:bg-accent rounded-t transition-all min-h-[4px] self-end"
                        style={{ height }}
                      />
                      <div className="absolute bottom-full mb-2 hidden group-hover:block z-10">
                        <div className="bg-surface-3 border border-border text-text-primary text-[11px] px-2 py-1 rounded whitespace-nowrap shadow-sm">
                          {day.views} views<br/>
                          <span className="text-text-muted">{new Date(day.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
