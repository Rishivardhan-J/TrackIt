import * as React from "react";
import { Command } from "cmdk";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { MOCK_OPPORTUNITIES } from "../../data/opportunities";
import { IconSearch, IconBriefcase, IconCalendar, IconLayoutDashboard, IconList, IconPlus, IconShieldCheck, IconFileSpreadsheet } from "@tabler/icons-react";

export function CommandPalette({ open, setOpen }: { open: boolean, setOpen: (o: boolean) => void }) {
  const navigate = useNavigate();
  const { role } = useAuth();

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(true);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [setOpen]);

  const runCommand = React.useCallback((command: () => void) => {
    setOpen(false);
    command();
  }, [setOpen]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]">
      <div className="fixed inset-0 bg-bg/80 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <Command
        className="relative w-full max-w-xl bg-surface-1 border border-border shadow-2xl rounded-card overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200"
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
      >
        <div className="flex items-center px-4 border-b border-border text-text-primary">
          <IconSearch className="w-5 h-5 text-text-muted shrink-0 mr-3" />
          <Command.Input
            autoFocus
            placeholder="Type a command or search..."
            className="w-full h-14 bg-transparent outline-none placeholder:text-text-muted text-[15px]"
          />
        </div>

        <Command.List className="max-h-[300px] overflow-y-auto p-2 scrollbar-hide">
          <Command.Empty className="py-6 text-center text-text-secondary text-[14px]">No results found.</Command.Empty>

          <Command.Group heading="Pages" className="text-[12px] font-medium text-text-muted px-2 py-1.5 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1.5">
            {role === 'student' ? (
              <>
                <Command.Item onSelect={() => runCommand(() => navigate('/student'))} className="flex items-center gap-3 px-3 py-2 rounded text-[14px] text-text-primary aria-selected:bg-accent aria-selected:text-accent-fg cursor-pointer transition-colors">
                  <IconLayoutDashboard className="w-4 h-4 text-inherit opacity-70" /> Dashboard
                </Command.Item>
                <Command.Item onSelect={() => runCommand(() => navigate('/student/opportunities'))} className="flex items-center gap-3 px-3 py-2 rounded text-[14px] text-text-primary aria-selected:bg-accent aria-selected:text-accent-fg cursor-pointer transition-colors">
                  <IconSearch className="w-4 h-4 text-inherit opacity-70" /> Browse Opportunities
                </Command.Item>
                <Command.Item onSelect={() => runCommand(() => navigate('/student/tracked'))} className="flex items-center gap-3 px-3 py-2 rounded text-[14px] text-text-primary aria-selected:bg-accent aria-selected:text-accent-fg cursor-pointer transition-colors">
                  <IconList className="w-4 h-4 text-inherit opacity-70" /> Tracked Pipeline
                </Command.Item>
                <Command.Item onSelect={() => runCommand(() => navigate('/student/calendar'))} className="flex items-center gap-3 px-3 py-2 rounded text-[14px] text-text-primary aria-selected:bg-accent aria-selected:text-accent-fg cursor-pointer transition-colors">
                  <IconCalendar className="w-4 h-4 text-inherit opacity-70" /> Calendar
                </Command.Item>
              </>
            ) : (
              <>
                <Command.Item onSelect={() => runCommand(() => navigate('/admin'))} className="flex items-center gap-3 px-3 py-2 rounded text-[14px] text-text-primary aria-selected:bg-accent aria-selected:text-accent-fg cursor-pointer transition-colors">
                  <IconLayoutDashboard className="w-4 h-4 text-inherit opacity-70" /> Admin Dashboard
                </Command.Item>
                <Command.Item onSelect={() => runCommand(() => navigate('/admin/manage'))} className="flex items-center gap-3 px-3 py-2 rounded text-[14px] text-text-primary aria-selected:bg-accent aria-selected:text-accent-fg cursor-pointer transition-colors">
                  <IconList className="w-4 h-4 text-inherit opacity-70" /> Manage Listings
                </Command.Item>
                <Command.Item onSelect={() => runCommand(() => navigate('/admin/moderation'))} className="flex items-center gap-3 px-3 py-2 rounded text-[14px] text-text-primary aria-selected:bg-accent aria-selected:text-accent-fg cursor-pointer transition-colors">
                  <IconShieldCheck className="w-4 h-4 text-inherit opacity-70" /> Moderation Queue
                </Command.Item>
                <Command.Item onSelect={() => runCommand(() => navigate('/admin/audit'))} className="flex items-center gap-3 px-3 py-2 rounded text-[14px] text-text-primary aria-selected:bg-accent aria-selected:text-accent-fg cursor-pointer transition-colors">
                  <IconList className="w-4 h-4 text-inherit opacity-70" /> Audit Log
                </Command.Item>
              </>
            )}
          </Command.Group>

          {role === 'admin' && (
            <Command.Group heading="Quick Actions" className="text-[12px] font-medium text-text-muted px-2 py-1.5 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1.5 mt-2">
              <Command.Item onSelect={() => runCommand(() => navigate('/admin/post'))} className="flex items-center gap-3 px-3 py-2 rounded text-[14px] text-text-primary aria-selected:bg-accent aria-selected:text-accent-fg cursor-pointer transition-colors">
                <IconPlus className="w-4 h-4 text-inherit opacity-70" /> Post New Opportunity
              </Command.Item>
              <Command.Item onSelect={() => runCommand(() => navigate('/admin/import'))} className="flex items-center gap-3 px-3 py-2 rounded text-[14px] text-text-primary aria-selected:bg-accent aria-selected:text-accent-fg cursor-pointer transition-colors">
                <IconFileSpreadsheet className="w-4 h-4 text-inherit opacity-70" /> Import via CSV
              </Command.Item>
            </Command.Group>
          )}

          <Command.Group heading="Opportunities" className="text-[12px] font-medium text-text-muted px-2 py-1.5 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1.5 mt-2">
            {MOCK_OPPORTUNITIES.slice(0, 10).map((opp) => (
              <Command.Item 
                key={opp.id} 
                onSelect={() => runCommand(() => navigate(role === 'student' ? `/student/opportunities/${opp.id}` : `/admin/opportunities/${opp.id}/edit`))}
                className="flex items-center justify-between px-3 py-2 rounded text-[14px] text-text-primary aria-selected:bg-accent aria-selected:text-accent-fg cursor-pointer transition-colors"
                value={`${opp.title} ${opp.orgName}`}
              >
                <div className="flex items-center gap-3">
                  <IconBriefcase className="w-4 h-4 text-inherit opacity-70 shrink-0" />
                  <span className="truncate max-w-[300px]">{opp.title}</span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded bg-surface-3 text-text-secondary aria-selected:bg-accent-fg/20 aria-selected:text-accent-fg">
                  {opp.orgName}
                </span>
              </Command.Item>
            ))}
          </Command.Group>

        </Command.List>
      </Command>
    </div>
  );
}
