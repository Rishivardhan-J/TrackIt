import * as React from "react";
import { useAuth } from "../../contexts/AuthContext";
import { getActivityLog } from "../../lib/dataService";
import type { ActivityLog as ActivityLogType } from "../../types";
import { Card } from "../../components/ui/Card";
import { Skeleton } from "../../components/ui/Skeleton";
import { EmptyState } from "../../components/ui/EmptyState";
import { IconSearch, IconLock } from "@tabler/icons-react";
import { cn } from "../../lib/utils";
import { formatDistanceToNow, format } from "date-fns";

export function AuditLog() {
  const { user } = useAuth();
  const isSuperAdmin = user?.adminRole === 'super_admin';

  const [logs, setLogs] = React.useState<ActivityLogType[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [filterAction, setFilterAction] = React.useState<string>('all');

  React.useEffect(() => {
    if (isSuperAdmin) {
      getActivityLog().then(data => {
        setLogs(data);
        setLoading(false);
      });
    }
  }, [isSuperAdmin]);

  if (!isSuperAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-full pt-32 pb-8">
        <div className="w-16 h-16 bg-surface-2 rounded-full flex items-center justify-center text-text-muted mb-4">
          <IconLock className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-semibold text-text-primary mb-2">Access Denied</h2>
        <p className="text-text-secondary text-[14px]">You need Super Admin privileges to view the Audit Log.</p>
      </div>
    );
  }

  const filteredLogs = logs.filter(l => {
    if (filterAction !== 'all' && l.action !== filterAction) return false;
    if (search && !l.targetTitle.toLowerCase().includes(search.toLowerCase()) && !l.actor.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const actions = ['all', 'created', 'updated', 'deleted', 'approved', 'rejected', 'closed'];

  return (
    <div className="flex flex-col gap-6 max-w-[1200px] mx-auto h-full pb-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Audit Log</h1>
          <p className="text-[14px] text-text-secondary mt-1">Review all administrative actions taken on the platform.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-surface-1 p-3 rounded-card border border-border">
        <div className="relative w-full max-w-sm">
          <IconSearch className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search logs..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-surface-2 border border-border rounded-input py-1.5 pl-9 pr-3 text-[13px] text-text-primary focus:border-accent focus:ring-1 focus:ring-accent transition-all outline-none"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
          {actions.map(act => (
            <button
              key={act}
              onClick={() => setFilterAction(act)}
              className={cn(
                "px-3 py-1.5 rounded-full text-[12px] font-medium capitalize transition-colors border whitespace-nowrap",
                filterAction === act ? "bg-text-primary text-surface-1 border-transparent" : "bg-surface-2 text-text-secondary border-border hover:text-text-primary"
              )}
            >
              {act}
            </button>
          ))}
        </div>
      </div>

      <Card className="p-0 overflow-hidden border-border bg-surface-1">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-surface-2/50 border-b border-border text-[12px] uppercase tracking-wider text-text-secondary">
                <th className="p-4 font-medium">Actor</th>
                <th className="p-4 font-medium">Action</th>
                <th className="p-4 font-medium">Target</th>
                <th className="p-4 font-medium text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="border-b border-border/50">
                    <td className="p-4"><Skeleton className="h-4 w-24" /></td>
                    <td className="p-4"><Skeleton className="h-5 w-16 rounded" /></td>
                    <td className="p-4"><Skeleton className="h-4 w-64" /></td>
                    <td className="p-4 text-right"><Skeleton className="h-4 w-20 ml-auto" /></td>
                  </tr>
                ))
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    <EmptyState 
                      icon={<IconSearch size={24} />} 
                      title="No matching logs" 
                      description="No audit logs match your search or filter." 
                    />
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => (
                  <tr key={log.id} className="border-b border-border/50 hover:bg-surface-2/30 transition-colors">
                    <td className="p-4 font-medium text-text-primary">{log.actor}</td>
                    <td className="p-4">
                      <span className={cn(
                        "px-2 py-1 rounded text-[11px] font-medium capitalize border",
                        log.action === 'created' || log.action === 'approved' ? "bg-safe/10 text-safe border-safe/20" :
                        log.action === 'deleted' || log.action === 'rejected' || log.action === 'closed' ? "bg-danger-bg text-danger border-danger/20" :
                        "bg-surface-3 text-text-secondary border-border"
                      )}>
                        {log.action}
                      </span>
                    </td>
                    <td className="p-4 text-text-primary max-w-[300px] truncate" title={log.targetTitle}>{log.targetTitle}</td>
                    <td className="p-4 text-right text-text-secondary" title={format(new Date(log.timestamp), "MMM d, yyyy h:mm a")}>
                      {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
